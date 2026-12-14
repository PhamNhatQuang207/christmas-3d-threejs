# Giáng Sinh An Lành — Interactive 3D Christmas Diorama (Three.js)

Website 3D tương tác chủ đề Giáng Sinh xây dựng bằng **Three.js**, **TypeScript**, **Vite**, **YouTube IFrame API** và **Web Audio API**.

## Tính năng nổi bật

- **Cây thông Noel tán lá thực tế**: Hơn 1.350 cành lá kim 3D (`InstancedMesh`) xếp tán rủ tự nhiên với lá xanh và đầu cành phủ tuyết nhẹ, dây chuỗi ngọc trai vàng rủ mềm, 12 nơ nhung đỏ, 54 quả châu họa tiết, 14 quả thông tự nhiên, 12 nhũ băng pha lê, 12 kẹo gậy, 10 chuông đồng, 140 bóng đèn dây tóc (3 chế độ: *Ấm áp*, *Lễ hội*, *Theo nhạc*) và ngôi sao vàng phát sáng trên đỉnh.
- **Ông già Noel 3D rigged (CC0-1.0)**: Mô hình 3D chuyên nghiệp tải qua `GLTFLoader` + `MeshoptDecoder` (`public/models/santa.glb`, nguồn CC0-1.0 từ `wass08/chatbot-kit-lite`) có hệ xương chuyển động mượt mà (`Idle`, `Talking`), biểu cảm khuôn mặt ARKit (mỉm cười, nháy mắt tự nhiên, nhép miệng cười *"Ho! Ho! Ho!"* khi nhấn vào), đi kèm túi quà vải bố và đèn lồng dầu phát sáng ấm áp.
- **16 hộp quà Giáng Sinh**: Đa dạng kích thước, hộp tròn & hộp vuông xếp chồng với 6 họa tiết giấy gói khác nhau, nơ ruy-băng 3D và hiệu ứng nảy đàn hồi khi nhấn vào.
- **Lò sưởi đá & ngọn lửa GLSL**: Ngọn lửa shader chuyển động mượt, củi cháy rực than hồng, tia lửa bay lên, ánh sáng hắt lung linh, vòng lá thông, 3 chiếc tất đung đưa và nến; nhấn vào lò sưởi để thổi bùng ngọn lửa.
- **Tuyết rơi đa lớp**: Tuyết rơi dày ngoài khung cửa sổ nhìn ra rừng thông đêm trăng và tuyết nhẹ nhàng bay khắp căn phòng (có nút chuyển *Nhẹ nhàng / Tuyết dày / Tắt*).
- **Máy đĩa nhạc phát bản có lời gốc**: Phát bản có lời *"All I Want for Christmas Is You"* (Mariah Carey) đồng bộ với đĩa vinyl quay, cần kim tự động hạ xuống rãnh đĩa, nốt nhạc vàng bay lên và dòng lời bài hát hiển thị trực tiếp; hỗ trợ chuyển chế độ **Piano & Hộp nhạc**, bật/tắt tiếng đĩa than, mở khung **Video**, tải file MP3/WAV riêng, hoặc **ẩn/hiện trình phát nhạc bằng nút thu gọn hoặc phím `M`**.

## Chạy cục bộ

```bash
npm install
npm run dev
```

Build bản production:

```bash
npm run build
```
