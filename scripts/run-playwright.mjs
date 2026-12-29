import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";

const pwArgs = process.argv.slice(2);

function findFreePort(startPort = 3100) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.on("error", () => resolve(findFreePort(startPort + 1)));
    server.listen(startPort, "127.0.0.1", () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : startPort;
      server.close(() => resolve(port));
    });
  });
}

function runPlaywright(baseURL) {
  const pwCli = path.resolve("node_modules/playwright/cli.js");
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [pwCli, "test", ...pwArgs], {
      stdio: "inherit",
      env: {
        ...process.env,
        PLAYWRIGHT_BASE_URL: baseURL,
      },
    });
    child.on("close", (code) => resolve(code ?? 1));
    child.on("error", () => resolve(1));
  });
}

function startNextServer(port, useProdStart) {
  const nextBin = path.resolve("node_modules/next/dist/bin/next");
  const mode = useProdStart ? "start" : "dev";
  return new Promise((resolve, reject) => {
    const srv = spawn(
      process.execPath,
      [nextBin, mode, "--hostname", "127.0.0.1", "--port", String(port)],
      {
        stdio: ["ignore", "pipe", "pipe"],
        env: process.env,
      }
    );

    let ready = false;
    let stderrBuf = "";
    const timer = setTimeout(() => {
      if (!ready) {
        srv.kill();
        reject(new Error(`Timed out waiting for Next.js ${mode} server on port ${port}.\n${stderrBuf}`));
      }
    }, 90_000);

    const onChunk = (chunk, isErr = false) => {
      const text = chunk.toString();
      if (isErr) stderrBuf += text;
      if (!ready && /Ready in/i.test(text)) {
        ready = true;
        clearTimeout(timer);
        resolve(srv);
      }
    };

    srv.stdout.on("data", (d) => onChunk(d, false));
    srv.stderr.on("data", (d) => onChunk(d, true));
    srv.on("exit", (code) => {
      if (!ready) {
        clearTimeout(timer);
        reject(new Error(`Next.js ${mode} server exited early (code ${code}).\n${stderrBuf}`));
      }
    });
  });
}

function stopServer(srv) {
  if (!srv || srv.exitCode !== null || srv.killed) return Promise.resolve();
  return new Promise((resolve) => {
    const fallback = setTimeout(resolve, 3_000);
    srv.once("close", () => {
      clearTimeout(fallback);
      resolve();
    });
    srv.kill();
  });
}

async function main() {
  if (process.env.PLAYWRIGHT_BASE_URL) {
    const code = await runPlaywright(process.env.PLAYWRIGHT_BASE_URL);
    process.exit(code);
  }

  const port = Number(process.env.PLAYWRIGHT_PORT) || (await findFreePort(3100));
  const baseURL = `http://127.0.0.1:${port}`;
  const hasProdBuild = fs.existsSync(path.resolve(".next/BUILD_ID"));
  const useProdStart =
    process.env.PLAYWRIGHT_USE_START === "1" ||
    (process.env.CI === "true" && hasProdBuild);
  console.log(`Starting Next.js ${useProdStart ? "production" : "dev"} server at ${baseURL}...`);

  let server;
  try {
    server = await startNextServer(port, useProdStart);
    console.log(`Next.js ready at ${baseURL}. Running Playwright...`);
    const code = await runPlaywright(baseURL);
    await stopServer(server);
    process.exit(code);
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    await stopServer(server);
    process.exit(1);
  }
}

main();
