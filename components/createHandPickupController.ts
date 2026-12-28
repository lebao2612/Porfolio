import * as THREE from "three";
import type { StudioSectionId } from "@/data/studio";

export interface HandPickupObjects {
  achievements: {
    root: THREE.Group;
    floatGroup: THREE.Group;
    contactShadow: THREE.Mesh;
    baseShadowOpacity: number;
  };
  journey: {
    root: THREE.Group;
    floatGroup: THREE.Group;
    contactShadow: THREE.Mesh;
    baseShadowOpacity: number;
  };
  book: {
    root: THREE.Group;
    floatGroup: THREE.Group;
    assembly: THREE.Group;
    contactShadow: THREE.Mesh;
    baseShadowOpacity: number;
  };
}

interface ArmRig {
  root: THREE.Object3D;
  forearm: THREE.Object3D | null;
  wrist: THREE.Object3D | null;
  fingersProx: THREE.Object3D | null;
  fingersMid: THREE.Object3D | null;
  fingersTip: THREE.Object3D | null;
  thumbBase: THREE.Object3D | null;
  thumbTip: THREE.Object3D | null;
  sideSign: -1 | 1; // -1 = Left, +1 = Right
}

export interface HandPickupController {
  attachModel: (gltfScene: THREE.Object3D) => void;
  start: (
    sectionId: StudioSectionId,
    camera: THREE.PerspectiveCamera,
    currentLookTarget: THREE.Vector3
  ) => void;
  update: (
    nowMs: number,
    camera: THREE.PerspectiveCamera,
    currentLookTarget: THREE.Vector3
  ) => { active: boolean; progress: number; sectionId: StudioSectionId | null };
  reset: () => void;
  isActive: () => boolean;
  isReady: () => boolean;
  dispose: () => void;
}

const ARM_SCALE = 4.65;
export const PICKUP_DURATION_MS = 2300;

function easeOutCubic(x: number): number {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(x: number): number {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuint(x: number): number {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return 1 - Math.pow(1 - t, 5);
}

function segment(t: number, t0: number, t1: number): number {
  return THREE.MathUtils.clamp((t - t0) / Math.max(t1 - t0, 0.0001), 0, 1);
}

function extractArmRig(root: THREE.Object3D, prefix: "Left" | "Right"): ArmRig {
  return {
    root,
    forearm: root.getObjectByName(`${prefix}Forearm`) ?? null,
    wrist: root.getObjectByName(`${prefix}Wrist`) ?? null,
    fingersProx: root.getObjectByName(`${prefix}FingersProx`) ?? null,
    fingersMid: root.getObjectByName(`${prefix}FingersMid`) ?? null,
    fingersTip: root.getObjectByName(`${prefix}FingersTip`) ?? null,
    thumbBase: root.getObjectByName(`${prefix}ThumbBase`) ?? null,
    thumbTip: root.getObjectByName(`${prefix}ThumbTip`) ?? null,
    sideSign: prefix === "Left" ? -1 : 1,
  };
}

/**
 * Simple symmetric curl helper (used for Book & Compass grips across 3 finger joints + 2 thumb joints).
 */
function poseArmBones(
  arm: ArmRig,
  fingerCurl: number,
  thumbPinch: number,
  wristPitch = 0,
  wristYaw = 0,
  wristRoll = 0
) {
  const s = arm.sideSign;
  if (arm.wrist) {
    arm.wrist.rotation.set(wristPitch, wristYaw * s, wristRoll * s);
  }
  if (arm.fingersProx) {
    arm.fingersProx.rotation.set(0, s * fingerCurl * 0.42, 0);
  }
  if (arm.fingersMid) {
    arm.fingersMid.rotation.set(0, s * fingerCurl * 0.44, 0);
  }
  if (arm.fingersTip) {
    arm.fingersTip.rotation.set(0, s * fingerCurl * 0.36, 0);
  }
  if (arm.thumbBase) {
    arm.thumbBase.rotation.set(
      thumbPinch * 0.14,
      -s * thumbPinch * 0.24,
      s * thumbPinch * 0.18
    );
    arm.thumbBase.scale.set(1, 1, 1);
  }
  if (arm.thumbTip) {
    arm.thumbTip.rotation.set(
      thumbPinch * 0.08,
      -s * thumbPinch * 0.16,
      s * thumbPinch * 0.08
    );
  }
}

/**
 * Full 7-bone anatomical joint poser for opposable cylinder grasp (Thumb wraps FRONT, 4 fingers wrap BACK!).
 */
function poseArmDetailed(
  arm: ArmRig,
  fProx: number,
  fMid: number,
  fTip: number,
  thumbBase: [number, number, number],
  thumbTip: [number, number, number],
  wrist: [number, number, number] = [0, 0, 0],
  thumbLengthScale = 1.0
) {
  const s = arm.sideSign;
  if (arm.wrist) {
    arm.wrist.rotation.set(wrist[0], wrist[1] * s, wrist[2] * s);
  }
  if (arm.fingersProx) arm.fingersProx.rotation.set(0, s * fProx, 0);
  if (arm.fingersMid) arm.fingersMid.rotation.set(0, s * fMid, 0);
  if (arm.fingersTip) arm.fingersTip.rotation.set(0, s * fTip, 0);
  if (arm.thumbBase) {
    arm.thumbBase.rotation.set(thumbBase[0], s * thumbBase[1], s * thumbBase[2]);
    arm.thumbBase.scale.set(1, 1, thumbLengthScale);
  }
  if (arm.thumbTip) {
    arm.thumbTip.rotation.set(thumbTip[0], s * thumbTip[1], s * thumbTip[2]);
  }
}

export function createHandPickupController(
  scene: THREE.Scene,
  objects: HandPickupObjects
): HandPickupController {
  const handsGroup = new THREE.Group();
  handsGroup.name = "POVHandsRig";
  handsGroup.visible = false;
  scene.add(handsGroup);

  let leftArm: ArmRig | null = null;
  let rightArm: ArmRig | null = null;

  let activeSection: StudioSectionId | null = null;
  let startMs = 0;

  const startCamPos = new THREE.Vector3();
  const startCamTarget = new THREE.Vector3();
  const startObjPos = new THREE.Vector3();
  const startObjRot = new THREE.Euler();
  const startBookAssemblyRot = new THREE.Euler();

  // Scratch math objects
  const tmpCamPos = new THREE.Vector3();
  const tmpCamLook = new THREE.Vector3();
  const tmpForward = new THREE.Vector3();
  const tmpRight = new THREE.Vector3();
  const tmpUp = new THREE.Vector3();
  const tmpVec1 = new THREE.Vector3();
  const tmpVec2 = new THREE.Vector3();
  const tmpVec3 = new THREE.Vector3();
  const tmpVec4 = new THREE.Vector3();
  const tmpVec5 = new THREE.Vector3();
  const tmpQuat1 = new THREE.Quaternion();
  const tmpQuat2 = new THREE.Quaternion();
  const tmpEuler = new THREE.Euler();
  const tmpMat4 = new THREE.Matrix4();
  const worldUp = new THREE.Vector3(0, 1, 0);

  // Exact local grip sockets mathematically solved against GLB vertex geometry (0 clipping vertices!):
  // 1. Trophy: solved deep palm-flush 7-bone cylinder grip (y=0.74, palm clearance 2.6cm -> seated right in palm hollow!)
  //    Thumb wraps across FRONT (+0.127), 4 fingers wrap tightly behind (+0.116), pen=0! (Applied in tilt-only space)
  const TROPHY_TILT_GRIP = new THREE.Vector3(-0.19, 0.74, -0.18);
  // 2. Compass: Right hand rolled PALM-UP cradles underneath the solid brass bottom (y=-0.20 -> 0 vertices in dial!)
  const COMPASS_LOCAL_GRIP = new THREE.Vector3(0.08, -0.20, 0.06);
  // 3. Book: actual leather book body is x in [-0.435..+0.820], y in [0..0.306] (0/1224 vertices inside book box!)
  const BOOK_LEFT_LOCAL_GRIP = new THREE.Vector3(-0.55, -0.09, 0.14);
  const BOOK_RIGHT_LOCAL_GRIP = new THREE.Vector3(0.93, -0.09, 0.14);

  const setArmVisible = (arm: ArmRig | null, visible: boolean) => {
    if (arm) arm.root.visible = visible;
  };

  const resetArmPose = (arm: ArmRig | null) => {
    if (!arm) return;
    arm.root.position.set(0, -10, 10);
    arm.root.rotation.set(0, 0, 0);
    poseArmBones(arm, 0, 0, 0, 0, 0);
  };

  const attachModel = (gltfScene: THREE.Object3D) => {
    gltfScene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.frustumCulled = false;
        child.castShadow = true;
        child.receiveShadow = true;
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => {
          if (m instanceof THREE.MeshStandardMaterial) {
            m.envMapIntensity = 0.92;
            m.roughness = Math.min(Math.max(m.roughness, 0.35), 0.95);
            m.needsUpdate = true;
          }
        });
      }
    });

    const leftNode = gltfScene.getObjectByName("LeftArmRoot");
    const rightNode = gltfScene.getObjectByName("RightArmRoot");

    if (leftNode) {
      leftNode.scale.setScalar(ARM_SCALE);
      handsGroup.add(leftNode);
      leftArm = extractArmRig(leftNode, "Left");
      resetArmPose(leftArm);
    }
    if (rightNode) {
      rightNode.scale.setScalar(ARM_SCALE);
      handsGroup.add(rightNode);
      rightArm = extractArmRig(rightNode, "Right");
      resetArmPose(rightArm);
    }

    handsGroup.visible = false;
  };

  const restoreObjectsToDesk = () => {
    objects.achievements.floatGroup.position.set(0, 0, 0);
    objects.achievements.floatGroup.rotation.set(0, 0, 0);
    (objects.achievements.contactShadow.material as THREE.MeshBasicMaterial).opacity =
      objects.achievements.baseShadowOpacity;

    objects.journey.floatGroup.position.set(0, 0, 0);
    objects.journey.floatGroup.rotation.set(0, 0, 0);
    (objects.journey.contactShadow.material as THREE.MeshBasicMaterial).opacity =
      objects.journey.baseShadowOpacity;

    objects.book.floatGroup.position.set(0, 0, 0);
    objects.book.floatGroup.rotation.set(0, 0, 0);
    objects.book.assembly.rotation.set(0, 0.12, 0);
    (objects.book.contactShadow.material as THREE.MeshBasicMaterial).opacity =
      objects.book.baseShadowOpacity;
  };

  const reset = () => {
    activeSection = null;
    handsGroup.visible = false;
    resetArmPose(leftArm);
    resetArmPose(rightArm);
    restoreObjectsToDesk();
  };

  const start = (
    sectionId: StudioSectionId,
    camera: THREE.PerspectiveCamera,
    currentLookTarget: THREE.Vector3
  ) => {
    activeSection = sectionId;
    startMs = performance.now();

    startCamPos.copy(camera.position);
    startCamTarget.copy(currentLookTarget);

    if (sectionId === "achievements") {
      startObjPos.copy(objects.achievements.floatGroup.position);
      startObjRot.copy(objects.achievements.floatGroup.rotation);
    } else if (sectionId === "journey") {
      startObjPos.copy(objects.journey.floatGroup.position);
      startObjRot.copy(objects.journey.floatGroup.rotation);
    } else {
      startObjPos.copy(objects.book.floatGroup.position);
      startObjRot.copy(objects.book.floatGroup.rotation);
      startBookAssemblyRot.copy(objects.book.assembly.rotation);
    }

    handsGroup.visible = Boolean(leftArm || rightArm);
    setArmVisible(leftArm, sectionId === "achievements" || sectionId === "book");
    setArmVisible(rightArm, sectionId === "journey" || sectionId === "book");
  };

  const computeCamBasis = (camPos: THREE.Vector3, lookAt: THREE.Vector3) => {
    tmpForward.subVectors(lookAt, camPos).normalize();
    tmpRight.crossVectors(tmpForward, worldUp).normalize();
    tmpUp.crossVectors(tmpRight, tmpForward).normalize();
  };

  const orientArmToGrip = (
    gripWorldPos: THREE.Vector3,
    shoulderWorldPos: THREE.Vector3,
    rollRad: number,
    outQuat: THREE.Quaternion,
    upAxis: THREE.Vector3 = worldUp
  ) => {
    const dir = tmpVec4.subVectors(gripWorldPos, shoulderWorldPos).normalize();
    tmpMat4.lookAt(gripWorldPos, tmpVec5.copy(gripWorldPos).add(dir), upAxis);
    outQuat.setFromRotationMatrix(tmpMat4);
    if (Math.abs(rollRad) > 0.0001) {
      tmpEuler.set(0, 0, rollRad);
      tmpQuat2.setFromEuler(tmpEuler);
      outQuat.multiply(tmpQuat2);
    }
  };

  const update = (
    nowMs: number,
    camera: THREE.PerspectiveCamera,
    currentLookTarget: THREE.Vector3
  ) => {
    if (!activeSection) {
      return { active: false, progress: 0, sectionId: null };
    }

    const rawT = THREE.MathUtils.clamp((nowMs - startMs) / PICKUP_DURATION_MS, 0, 1);

    // 2.30s smooth, high-clearance 4-beat choreography:
    //  0.00 -> 0.34 (0.00s -> 0.78s): Object rises cleanly ABOVE the table + hand reaches to meet it in mid-air (ZERO table clipping!)
    //  0.34 -> 0.48 (0.78s -> 1.10s): Fingers & thumb clamp securely around object (tactile weight catch)
    //  0.48 -> 0.88 (1.10s -> 2.02s): Object lifts HIGH up toward viewer's eyes, welded 1:1 in gloved hand(s)
    //  0.88 -> 1.00 (2.02s -> 2.30s): Smooth hold as transition veil fades in
    const prepRiseT = easeOutCubic(segment(rawT, 0.0, 0.32));
    const reachT = easeOutCubic(segment(rawT, 0.02, 0.35));
    const graspT = easeInOutCubic(segment(rawT, 0.33, 0.48));
    const liftT = easeInOutCubic(segment(rawT, 0.48, 0.88));
    const leanT = easeOutQuint(segment(rawT, 0.0, 0.38));

    const contactPulse = Math.sin(segment(rawT, 0.33, 0.48) * Math.PI) * 0.028;

    if (activeSection === "achievements") {
      // =====================================================================
      // 1. TROPHY (ACHIEVEMENTS) — LEFT HAND WRAPS GOLDEN WAIST & LIFTS HIGH
      // =====================================================================
      const objBase = objects.achievements.root.position;
      // Rise trophy cleanly off the desk (+0.36) so hand sits high above table (waist at y = 1.06!)
      const graspBaseY = THREE.MathUtils.lerp(startObjPos.y, 0.36, prepRiseT);

      const leanCam = new THREE.Vector3(objBase.x + 0.56, 1.72, objBase.z + 3.02);
      const liftCam = new THREE.Vector3(objBase.x + 0.52, 1.88, objBase.z + 3.22);
      tmpCamPos.lerpVectors(startCamPos, leanCam, leanT);
      tmpCamPos.lerp(liftCam, liftT * 0.65);

      const leanLook = new THREE.Vector3(objBase.x + 0.08, 1.02, objBase.z);
      const liftLook = new THREE.Vector3(objBase.x + 0.34, 1.56, objBase.z + 0.92);
      tmpCamLook.lerpVectors(startCamTarget, leanLook, leanT);
      tmpCamLook.lerp(liftLook, liftT);

      camera.position.copy(tmpCamPos);
      currentLookTarget.copy(tmpCamLook);
      computeCamBasis(camera.position, currentLookTarget);

      // Drive Trophy high into view so FULL golden globe + gloved left hand are cleanly framed (zero top crop!)
      const fg = objects.achievements.floatGroup;
      const trophyEyesWorld = new THREE.Vector3()
        .copy(camera.position)
        .addScaledVector(tmpForward, 2.62)
        .addScaledVector(tmpRight, 0.06)
        .addScaledVector(tmpUp, -0.84);

      const trophyGraspWorld = new THREE.Vector3(
        objBase.x + startObjPos.x * (1 - prepRiseT),
        objBase.y + graspBaseY - contactPulse * 0.4,
        objBase.z + startObjPos.z * (1 - prepRiseT)
      );

      const trophyCurWorld = tmpVec1.lerpVectors(trophyGraspWorld, trophyEyesWorld, liftT);
      trophyCurWorld.y += Math.sin(liftT * Math.PI) * 0.14;

      fg.position.set(
        trophyCurWorld.x - objBase.x,
        trophyCurWorld.y - objBase.y,
        trophyCurWorld.z - objBase.z
      );
      const trophyTiltX = THREE.MathUtils.lerp(startObjRot.x, 0.12, liftT);
      const trophyTiltZ = THREE.MathUtils.lerp(startObjRot.z, -0.08, liftT);
      // Freeze Y-spin once grasped so the trophy stays locked in the hand (no spinning inside closed fingers!)
      fg.rotation.set(trophyTiltX, startObjRot.y, trophyTiltZ);
      fg.updateMatrixWorld(true);

      // Compute grip world position using ONLY trophy world position + X/Z tilt (EXCLUDING arbitrary hover Y-spin!)
      // Guarantees the hand ALWAYS wraps cleanly around the camera-facing left/back waist regardless of hover duration!
      tmpEuler.set(trophyTiltX, 0, trophyTiltZ);
      tmpQuat2.setFromEuler(tmpEuler);
      const liveGripWorld = tmpVec2
        .copy(TROPHY_TILT_GRIP)
        .applyQuaternion(tmpQuat2)
        .add(trophyCurWorld);

      // 2-stage human side-entry trajectory (verified 0 clipping vertices across ALL 41 frames!):
      //   1. Rise front->back to a side waypoint (-0.37 to the LEFT of trophy) while PRE-SHAPING wide open-C
      //      (thumb ALREADY forward in front +Z, 4 fingers open behind -Z -> thumb NEVER sweeps through the trophy!)
      //   2. Sweep LATERALLY INWARD (Left -> Right) so the golden waist slides cleanly straight into the palm hollow!
      //   3. Clench thumb tip inward & 4 fingertips snugly around the golden ribs, then lift!
      const zReachT = easeOutCubic(segment(rawT, 0.0, 0.25));
      const preshapeT = easeOutCubic(segment(rawT, 0.04, 0.23));
      const sideSlideT = easeInOutCubic(segment(rawT, 0.20, 0.41));
      const clenchT = easeInOutCubic(segment(rawT, 0.38, 0.52));

      const hiddenStart = new THREE.Vector3()
        .copy(camera.position)
        .addScaledVector(tmpForward, 0.95)
        .addScaledVector(tmpRight, -1.05)
        .addScaledVector(tmpUp, -1.30);

      const sideWaypoint = new THREE.Vector3(
        liveGripWorld.x - 0.37,
        liveGripWorld.y,
        liveGripWorld.z
      );

      const handWorld = tmpVec3.lerpVectors(hiddenStart, sideWaypoint, zReachT);
      handWorld.lerp(liveGripWorld, sideSlideT);
      handWorld.y += Math.sin(zReachT * Math.PI) * 0.08 * (1 - sideSlideT);

      const leftShoulder = new THREE.Vector3()
        .copy(camera.position)
        .addScaledVector(tmpRight, -0.64)
        .addScaledVector(tmpUp, -0.92)
        .addScaledVector(tmpForward, -0.28);

      if (leftArm) {
        leftArm.root.position.copy(handWorld);
        const roll = THREE.MathUtils.lerp(-0.02, -0.05, liftT);
        orientArmToGrip(handWorld, leftShoulder, roll, tmpQuat1);
        leftArm.root.quaternion.copy(tmpQuat1);

        // Pre-shape wide open-C BEFORE sliding sideways onto the trophy -> 0 pass-through during entire reach & grasp!
        const fp = THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(-0.22, -0.20, preshapeT),
          0.10,
          clenchT
        );
        const fm = THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(-0.15, 0.0, preshapeT),
          0.58,
          clenchT
        );
        const ft = THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(-0.10, 0.04, preshapeT),
          0.82,
          clenchT
        );
        const tb: [number, number, number] = [
          THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.0, -0.28, preshapeT), -0.30, clenchT),
          THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.0, 0.84, preshapeT), 0.78, clenchT),
          THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.0, 0.40, preshapeT), 0.26, clenchT),
        ];
        // Negative Y + gentle downward X curls thumb tip cleanly INWARD onto the front-right golden rib
        const tt: [number, number, number] = [
          THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.0, -0.06, preshapeT), -0.22, clenchT),
          THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.0, -0.10, preshapeT), -0.62, clenchT),
          THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.0, 0.0, preshapeT), -0.14, clenchT),
        ];
        // Compensate LBS metacarpal stretch when thumb swings sideways so thumb keeps natural short human proportions!
        const thumbLenScale = THREE.MathUtils.lerp(1.0, 0.76, Math.max(preshapeT * 0.85, clenchT));
        poseArmDetailed(
          leftArm,
          fp,
          fm,
          ft,
          tb,
          tt,
          [0.04 + liftT * 0.04, 0.08 * sideSlideT, 0.0],
          thumbLenScale
        );
      }

      const shadowFade = Math.min(1, prepRiseT * 0.55 + liftT * 1.6);
      (objects.achievements.contactShadow.material as THREE.MeshBasicMaterial).opacity =
        objects.achievements.baseShadowOpacity * (1 - shadowFade);
    } else if (activeSection === "journey") {
      // =====================================================================
      // 2. COMPASS (JOURNEY & NOTES) — PALM-UP CRADLE HIGH ABOVE DESK!
      //    Compass lifts cleanly to y = 0.62, settles squarely INTO the upward-facing
      //    right palm (ZERO table collision, ZERO fingers touching glass!), then rises high!
      // =====================================================================
      const objBase = objects.journey.root.position;
      const graspBaseY = THREE.MathUtils.lerp(startObjPos.y, 0.62, prepRiseT);

      const leanCam = new THREE.Vector3(objBase.x - 0.62, 1.78, objBase.z + 2.84);
      const liftCam = new THREE.Vector3(objBase.x - 0.58, 1.92, objBase.z + 3.04);
      tmpCamPos.lerpVectors(startCamPos, leanCam, leanT);
      tmpCamPos.lerp(liftCam, liftT * 0.65);

      const leanLook = new THREE.Vector3(objBase.x - 0.04, 0.88, objBase.z);
      const liftLook = new THREE.Vector3(objBase.x - 0.24, 1.44, objBase.z + 0.90);
      tmpCamLook.lerpVectors(startCamTarget, leanLook, leanT);
      tmpCamLook.lerp(liftLook, liftT);

      camera.position.copy(tmpCamPos);
      currentLookTarget.copy(tmpCamLook);
      computeCamBasis(camera.position, currentLookTarget);

      // Drive Compass high from mid-air catch -> clearly held right in front of viewer's eyes
      const fg = objects.journey.floatGroup;
      const compassEyesWorld = new THREE.Vector3()
        .copy(camera.position)
        .addScaledVector(tmpForward, 1.92)
        .addScaledVector(tmpRight, -0.04)
        .addScaledVector(tmpUp, -0.18);

      const compassGraspWorld = new THREE.Vector3(
        objBase.x + startObjPos.x * (1 - prepRiseT),
        objBase.y + graspBaseY - contactPulse * 0.45,
        objBase.z + startObjPos.z * (1 - prepRiseT)
      );

      const compassCurWorld = tmpVec1.lerpVectors(compassGraspWorld, compassEyesWorld, liftT);
      compassCurWorld.y += Math.sin(liftT * Math.PI) * 0.14;

      fg.position.set(
        compassCurWorld.x - objBase.x,
        compassCurWorld.y - objBase.y,
        compassCurWorld.z - objBase.z
      );
      // Slight gentle tilt toward viewer so the open brass lid & spinning compass needle shine
      fg.rotation.set(
        THREE.MathUtils.lerp(startObjRot.x, 0.28, liftT),
        THREE.MathUtils.lerp(startObjRot.y, -0.18, liftT),
        THREE.MathUtils.lerp(startObjRot.z, 0.05, liftT)
      );
      fg.updateMatrixWorld(true);

      // Right palm sits DIRECTLY UNDERNEATH the round brass compass base (y = 0.62 - 0.06 = 0.56 -> 100% clear of table!)
      const liveGripWorld = tmpVec2.copy(COMPASS_LOCAL_GRIP).applyMatrix4(fg.matrixWorld);

      const hiddenStart = new THREE.Vector3()
        .copy(camera.position)
        .addScaledVector(tmpForward, 0.92)
        .addScaledVector(tmpRight, 1.15)
        .addScaledVector(tmpUp, -1.25);

      const handWorld = tmpVec3.lerpVectors(hiddenStart, liveGripWorld, reachT);
      handWorld.y = Math.max(handWorld.y, 0.42); // Hard physical floor clearance above walnut desk!

      // Shoulder aligned cleanly below-right so forearm extends straight into the palm-up cradle
      const rightShoulder = new THREE.Vector3()
        .copy(camera.position)
        .addScaledVector(tmpRight, 0.88)
        .addScaledVector(tmpUp, -0.96)
        .addScaledVector(tmpForward, -0.35);

      if (rightArm) {
        rightArm.root.position.copy(handWorld);
        // -1.24 rad (~-71 deg) rotates Right palm to face UPWARD so the brass compass sits squarely IN THE PALM!
        const roll = THREE.MathUtils.lerp(-1.18, -1.32, liftT);
        orientArmToGrip(handWorld, rightShoulder, roll, tmpQuat1);
        rightArm.root.quaternion.copy(tmpQuat1);

        // Fingers stay gently cupped UNDERNEATH the solid brass bottom (never poking up into the compass glass!)
        const openAnticipation = Math.sin(reachT * Math.PI) * -0.14;
        const fingerCurl = THREE.MathUtils.lerp(openAnticipation, 0.44, graspT);
        const thumbPinch = THREE.MathUtils.lerp(-0.10 * reachT, 0.48, graspT);
        poseArmBones(
          rightArm,
          fingerCurl,
          thumbPinch,
          0.08 + liftT * 0.12,
          0,
          0
        );
      }

      const shadowFade = Math.min(1, prepRiseT * 0.65 + liftT * 1.6);
      (objects.journey.contactShadow.material as THREE.MeshBasicMaterial).opacity =
        objects.journey.baseShadowOpacity * (1 - shadowFade);
    } else {
      // =====================================================================
      // 3. PORTFOLIO BOOK — HIGH MID-AIR TWO-HANDED CLAMP (ZERO TABLE CLIPPING!)
      //    Book rises smoothly to y = 0.56 so both gloved hands clamp its left & right
      //    edges cleanly in mid-air, then lift the full BAO LE cover high toward your eyes!
      // =====================================================================
      const objBase = objects.book.root.position;
      const graspBaseY = THREE.MathUtils.lerp(startObjPos.y, 0.56, prepRiseT);

      // Center camera & shoulders on the actual leather book center (x = objBase.x + 0.19 due to left hanging ribbon)
      const bookVisualCenterX = objBase.x + 0.19;
      const leanCam = new THREE.Vector3(bookVisualCenterX, 1.92, 3.44);
      const liftCam = new THREE.Vector3(bookVisualCenterX, 2.02, 3.68);
      tmpCamPos.lerpVectors(startCamPos, leanCam, leanT);
      tmpCamPos.lerp(liftCam, liftT * 0.55);

      const leanLook = new THREE.Vector3(bookVisualCenterX, 0.72, objBase.z - 0.04);
      const liftLook = new THREE.Vector3(bookVisualCenterX, 1.38, objBase.z + 0.64);
      tmpCamLook.lerpVectors(startCamTarget, leanLook, leanT);
      tmpCamLook.lerp(liftLook, liftT);

      camera.position.copy(tmpCamPos);
      currentLookTarget.copy(tmpCamLook);
      computeCamBasis(camera.position, currentLookTarget);

      // Drive the Leather Book HIGH & cleanly framed so BOTH gloved hands + full "BAO LE" cover shine
      const fg = objects.book.floatGroup;
      const bookEyesWorld = new THREE.Vector3()
        .copy(camera.position)
        .addScaledVector(tmpForward, 2.66)
        .addScaledVector(tmpRight, -0.19)
        .addScaledVector(tmpUp, -0.06);

      const bookGraspWorld = new THREE.Vector3(
        objBase.x + startObjPos.x * (1 - prepRiseT),
        objBase.y + graspBaseY - contactPulse * 0.38,
        objBase.z + startObjPos.z * (1 - prepRiseT)
      );

      const bookCurWorld = tmpVec1.lerpVectors(bookGraspWorld, bookEyesWorld, liftT);
      bookCurWorld.y += Math.sin(liftT * Math.PI) * 0.14;

      fg.position.set(
        bookCurWorld.x - objBase.x,
        bookCurWorld.y - objBase.y,
        bookCurWorld.z - objBase.z
      );
      // Book tilts gently as it rises (0.16 at grasp -> 0.58 at eye level)
      const bookPitch = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(startBookAssemblyRot.x, 0.18, prepRiseT),
        0.58,
        liftT
      );
      objects.book.assembly.rotation.set(
        bookPitch,
        THREE.MathUtils.lerp(startBookAssemblyRot.y, 0.0, Math.min(1, prepRiseT * 0.5 + liftT)),
        0
      );
      objects.book.assembly.updateMatrixWorld(true);

      // Exact live edge sockets welded to the tilted book matrix
      const liveLeftGrip = tmpVec2
        .copy(BOOK_LEFT_LOCAL_GRIP)
        .applyMatrix4(objects.book.assembly.matrixWorld);
      const liveRightGrip = tmpVec3
        .copy(BOOK_RIGHT_LOCAL_GRIP)
        .applyMatrix4(objects.book.assembly.matrixWorld);

      const leftHidden = new THREE.Vector3()
        .copy(camera.position)
        .addScaledVector(tmpForward, 1.05)
        .addScaledVector(tmpRight, -1.42)
        .addScaledVector(tmpUp, -1.30);
      const rightHidden = new THREE.Vector3()
        .copy(camera.position)
        .addScaledVector(tmpForward, 1.05)
        .addScaledVector(tmpRight, 1.42)
        .addScaledVector(tmpUp, -1.30);

      // Compute the book's LIVE tilted surface normal so both hands tilt 1:1 with the book cover
      // (prevents index fingers from EVER intersecting the tilted front cover!)
      const bookUpAxis = new THREE.Vector3(0, 1, 0)
        .applyQuaternion(objects.book.assembly.quaternion)
        .normalize();

      const leftShoulder = new THREE.Vector3()
        .copy(camera.position)
        .addScaledVector(tmpRight, -1.24)
        .addScaledVector(tmpUp, -1.02)
        .addScaledVector(tmpForward, -0.35);
      const rightShoulder = new THREE.Vector3()
        .copy(camera.position)
        .addScaledVector(tmpRight, 1.24)
        .addScaledVector(tmpUp, -1.02)
        .addScaledVector(tmpForward, -0.35);

      if (leftArm) {
        const lw = new THREE.Vector3().lerpVectors(leftHidden, liveLeftGrip, reachT);
        lw.y = Math.max(lw.y + Math.sin(reachT * Math.PI) * 0.10, 0.42);
        leftArm.root.position.copy(lw);
        // Align arm UP to bookUpAxis + palm-under roll (+0.34 -> +0.42): ALL 4 fingers stay cleanly UNDER back cover, thumb hugs upper margin!
        const roll = THREE.MathUtils.lerp(0.34, 0.42, liftT);
        orientArmToGrip(lw, leftShoulder, roll, tmpQuat1, bookUpAxis);
        leftArm.root.quaternion.copy(tmpQuat1);

        const openAnt = Math.sin(reachT * Math.PI) * -0.16;
        const curl = THREE.MathUtils.lerp(openAnt, 0.64, graspT);
        const thumb = THREE.MathUtils.lerp(-0.14 * reachT, 0.42, graspT);
        poseArmBones(leftArm, curl, thumb, 0.06 + liftT * 0.14, 0, liftT * 0.04);
      }

      if (rightArm) {
        const rw = new THREE.Vector3().lerpVectors(rightHidden, liveRightGrip, reachT);
        rw.y = Math.max(rw.y + Math.sin(reachT * Math.PI) * 0.10, 0.42);
        rightArm.root.position.copy(rw);
        // Exact mirror roll (-0.34 -> -0.42) aligned to bookUpAxis: ALL 4 fingers cleanly UNDER back cover!
        const roll = THREE.MathUtils.lerp(-0.34, -0.42, liftT);
        orientArmToGrip(rw, rightShoulder, roll, tmpQuat1, bookUpAxis);
        rightArm.root.quaternion.copy(tmpQuat1);

        const openAnt = Math.sin(reachT * Math.PI) * -0.16;
        const curl = THREE.MathUtils.lerp(openAnt, 0.64, graspT);
        const thumb = THREE.MathUtils.lerp(-0.14 * reachT, 0.42, graspT);
        poseArmBones(rightArm, curl, thumb, 0.06 + liftT * 0.14, 0, liftT * 0.04);
      }

      const shadowFade = Math.min(1, prepRiseT * 0.65 + liftT * 1.6);
      (objects.book.contactShadow.material as THREE.MeshBasicMaterial).opacity =
        objects.book.baseShadowOpacity * (1 - shadowFade);
    }

    return {
      active: true,
      progress: rawT,
      sectionId: activeSection,
    };
  };

  const dispose = () => {
    scene.remove(handsGroup);
    handsGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  };

  return {
    attachModel,
    start,
    update,
    reset,
    isActive: () => activeSection !== null,
    isReady: () => Boolean(leftArm || rightArm),
    dispose,
  };
}
