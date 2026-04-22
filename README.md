# Bao Le Portfolio

Portfolio cá nhân được xây dựng bằng Next.js, React, TypeScript và Tailwind CSS.

## Mục Tiêu Dự Án

- Giới thiệu thông tin cá nhân, kỹ năng và kinh nghiệm dự án.
- Trình bày portfolio theo phong cách hiện đại, tối giản, responsive.
- Hỗ trợ chuyển đổi Dark/Light theme và lưu trạng thái theme trên trình duyệt.

## Tính Năng Chính

- Header cố định ở đầu trang khi scroll.
- Chuyển đổi theme Dark/Light từ nút ở header.
- Hero section giới thiệu nhanh về bản thân.
- About section hiển thị ảnh đại diện, học vấn và năng lực.
- Projects section gồm các project card, hỗ trợ nút GitHub và Demo theo dữ liệu.
- Skills section hiển thị nhóm kỹ năng và chứng chỉ.
- Contact section với email, số điện thoại và liên kết mạng xã hội.
- Responsive tốt cho desktop và mobile.

## Công Nghệ Sử Dụng

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- ESLint

## Cấu Trúc Thư Mục Chính

```text
app/
	layout.tsx
	page.tsx
	globals.css

components/
	IconButton.tsx
	Pill.tsx
	ProjectCard.tsx
	SectionHeading.tsx

sections/
	Header.tsx
	Hero.tsx
	About.tsx
	Projects.tsx
	Skills.tsx
	Contact.tsx

public/
	assets/
		avatar.jpg
```

## Cài Đặt Và Chạy Dự Án

1. Cài dependency

```bash
npm install
```

2. Chạy môi trường development

```bash
npm run dev
```

3. Mở trình duyệt tại địa chỉ

```text
http://localhost:3000
```

## Build Production

```bash
npm run build
npm run start
```

## Tùy Chỉnh Nhanh Nội Dung

- Sửa nội dung trang chính tại các file trong thư mục sections.
- Sửa danh sách project tại sections/Projects.tsx.
- Sửa kỹ năng và chứng chỉ tại sections/Skills.tsx.
- Sửa thông tin liên hệ tại sections/Contact.tsx.
- Thay ảnh đại diện tại public/assets/avatar.jpg.

## Theme Dark/Light

- Nút theme nằm ở header.
- Trạng thái theme được lưu bằng localStorage.
- Theme được áp dụng thông qua thuộc tính data-theme trên thẻ html.

## Scripts

- npm run dev: Chạy development server.
- npm run build: Build production.
- npm run start: Chạy bản build production.
- npm run lint: Kiểm tra lint.

## Thông Tin Liên Hệ

- GitHub: https://github.com/lebao2612
- Email: btaldforever@gmail.com
