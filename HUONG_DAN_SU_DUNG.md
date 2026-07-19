# Hướng dẫn sử dụng Add Subtitle Youtube

Tài liệu này hướng dẫn cài đặt và sử dụng extension để thêm hoặc cập nhật tiêu đề, mô tả và phụ đề từ Google Sheet trên YouTube Studio.

## 1. Cài đặt extension

1. Mở Chrome và truy cập `chrome://extensions`.
2. Bật **Chế độ dành cho nhà phát triển** (Developer mode).
3. Chọn **Tải tiện ích đã giải nén** (Load unpacked).
4. Chọn thư mục `AutoAddSubtitleYoutube` chứa file `manifest.json`.
5. Ghim extension lên thanh công cụ nếu cần.

Khi bấm biểu tượng extension, giao diện sẽ mở ở Side Panel của Chrome.

Sau mỗi lần cập nhật mã nguồn extension, vào `chrome://extensions`, bấm **Tải lại** rồi reload tab YouTube Studio.

## 2. Chuẩn bị Google Sheet

Nên đặt hàng đầu tiên là header theo mẫu:

| language | title              | description         | subtitle                                    |
| -------- | ------------------ | ------------------- | ------------------------------------------- |
| vi       | Tiêu đề tiếng Việt | Mô tả tiếng Việt    | `00:00: Nội dung;00:05: Nội dung tiếp theo` |
| en       | English title      | English description | `00:00: Content;00:05: Next content`        |

- `language`: mã ngôn ngữ YouTube, ví dụ `vi`, `en`, `es`.
- `title`: tiêu đề theo ngôn ngữ.
- `description`: mô tả theo ngôn ngữ; có thể để trống nếu chức năng không cần.
- `subtitle`: các câu phụ đề ngăn cách bằng dấu `;`.

Extension tự nhận diện các header phổ biến như `language`, `lang`, `title`, `description`, `subtitle`, `phụ đề`. Nếu không có header, nhập chữ cột thủ công, ví dụ `B`, `C`, `D`, `E`.

### Định dạng phụ đề

Mỗi đoạn dùng định dạng `thời gian: nội dung`, các đoạn cách nhau bằng dấu `;`:

```text
00:00: Xin chào;00:05: Chào mừng bạn;01:02: Nội dung tiếp theo
```

## 3. Kết nối Google Sheet

1. Mở đúng Google Sheet trong tab Chrome đang hoạt động.
2. Mở Side Panel của extension.
3. Nhập **Tên trang tính** nếu cần. Giá trị mặc định hiện tại là `1`.
4. Bấm **Test connect Google Sheet**.
5. Nếu Chrome yêu cầu quyền Google, chọn tài khoản có quyền xem Sheet và chấp nhận.
6. Khi hiện thông báo `Kết nối Google Sheet OK`, URL Sheet và cấu hình sẽ được lưu trên máy.

Nếu Sheet công khai, extension có thể đọc bằng chế độ **Anyone with the link – Viewer**. Nếu Sheet riêng tư, tài khoản Chrome/OAuth phải có quyền xem.

Nút **Lưu dữ liệu** lưu tên trang tính và các cột để dùng lại cho những lần sau.

![Minh họa các bước kết nối Google Sheet](docs/images/ket-noi-google-sheet.png)

> Hình minh họa: giao diện thực tế có thể thay đổi nhẹ theo phiên bản Chrome.

## 4. Chuẩn bị YouTube Studio

Trước khi chạy một chức năng:

1. Mở video cần xử lý tại `https://studio.youtube.com/`.
2. Vào phần **Phụ đề** của video để thấy danh sách ngôn ngữ.
3. Đóng các hộp thoại chỉnh sửa phụ đề đang mở.
4. Giữ tab YouTube Studio là tab đang hoạt động.
5. Chọn đúng chức năng theo trạng thái của video.

Không chuyển tab hoặc đóng Side Panel khi extension đang hiển thị **Đang chạy...**.

## 5. Các chức năng chính

![Minh họa cách chọn chức năng theo trạng thái video](docs/images/chon-chuc-nang.png)

### 5.1. Thêm tiêu đề + phụ đề (video mới)

![Hướng dẫn thêm tiêu đề và phụ đề cho video mới](docs/images/them-tieu-de-phu-de-video-moi.png)

Dùng khi video mới, chưa có hoặc có rất ít dữ liệu dịch.

1. Chọn **Thêm tiêu đề + phụ đề (video mới)**.
2. Kiểm tra tên trang tính.
3. Nhập các cột mã ngôn ngữ, tiêu đề, mô tả và phụ đề.
4. Bấm **Thêm mới**.
5. Chờ thông báo kết quả.

Extension sẽ tạo/ngắt qua từng ngôn ngữ, thêm tiêu đề và mô tả, sau đó upload phụ đề nếu đã cấu hình cột phụ đề. Dòng thiếu mã ngôn ngữ hoặc tiêu đề sẽ bị bỏ qua.

### 5.2. Cập nhật tiêu đề + phụ đề (video cũ)

![Hướng dẫn cập nhật tiêu đề và phụ đề cho video cũ](docs/images/cap-nhat-tieu-de-phu-de-video-cu.png)

Chức năng này xóa dữ liệu tiêu đề/phụ đề cũ rồi tạo lại từ Google Sheet.

1. Chọn **Cập nhật tiêu đề + phụ đề (video cũ)**.
2. Kiểm tra các cột dữ liệu.
3. Bấm **Cập nhật**.
4. Đọc cửa sổ xem trước tối đa 10 dòng dữ liệu.
5. Chọn **OK** để xóa dữ liệu cũ và tạo lại, hoặc **Cancel** để dừng.

> Cảnh báo: đây là thao tác thay thế dữ liệu. Chỉ bấm **OK** khi phần xem trước đúng cột và đúng nội dung.

Nếu để trống cột phụ đề, extension chỉ tạo lại tiêu đề và mô tả.

### 5.3. Thêm tiêu đề + mô tả (YT mới)

![Hướng dẫn thêm tiêu đề và mô tả trên YouTube mới](docs/images/them-tieu-de-mo-ta-yt-moi.png)

Dùng để thêm tiêu đề và mô tả mà không xử lý phụ đề.

1. Chọn **Thêm tiêu đề + mô tả (YT mới)**.
2. Nhập tên trang tính và các cột `language`, `title`, `description`.
3. Bấm **Thêm tiêu đề**.

Các ngôn ngữ đã tồn tại hoặc đang bị YouTube vô hiệu hóa có thể được bỏ qua.

### 5.4. Cập nhật tiêu đề + mô tả (YT mới)

![Hướng dẫn cập nhật tiêu đề và mô tả trên YouTube mới](docs/images/cap-nhat-tieu-de-mo-ta-yt-moi.png)

Dùng khi các ngôn ngữ và tiêu đề đã tồn tại trên giao diện YouTube mới.

1. Sửa nội dung trong Google Sheet.
2. Chọn **Cập nhật tiêu đề + mô tả (YT mới)**.
3. Kiểm tra cột mã ngôn ngữ, tiêu đề và mô tả.
4. Bấm **Cập nhật tiêu đề + mô tả**.
5. Chờ thông báo số lượng thành công, lỗi và bỏ qua.

Extension mở trực tiếp ô tiêu đề đã xuất bản, thay nội dung và publish lại. Ngôn ngữ không có trong Google Sheet sẽ được bỏ qua.

## 6. Chức năng quản trị

Các nút sau chỉ hiển thị với tài khoản quản trị đã cấu hình trong extension:

- **Thêm tiêu đề**: thêm riêng tiêu đề/mô tả.
- **Thêm phụ đề**: dùng một cột nội dung phụ đề để xử lý các ngôn ngữ phù hợp.
- **Thêm phụ đề theo ngôn ngữ**: ghép mã ngôn ngữ với đúng dòng phụ đề.
- **Xem log lỗi** và **Xóa log lỗi**.
- Cấu hình access token hoặc OAuth dùng để kiểm thử.

Người dùng thông thường không cần nhập access token, `client_id`, `client_secret` hoặc `refresh_token`.

## 7. Ý nghĩa các trường

| Trường          | Ý nghĩa                    | Mặc định |
| --------------- | -------------------------- | -------- |
| Tên trang tính  | Tên tab trong Google Sheet | `1`      |
| Cột mã ngôn ngữ | Cột chứa mã như `vi`, `en` | `B`      |
| Cột tiêu đề     | Cột chứa tiêu đề           | `C`      |
| Cột mô tả       | Cột chứa mô tả             | `D`      |
| Cột phụ đề      | Cột chứa nội dung phụ đề   | để trống |

Khi Sheet có header hợp lệ, một số chức năng sẽ ưu tiên cột nhận diện từ header. Vì vậy hãy kiểm tra cửa sổ xem trước trước khi chạy chức năng cập nhật video cũ.

## 8. Xử lý lỗi thường gặp

### “Chưa có Google Sheet”

Mở tab Google Sheet cần dùng rồi bấm **Test connect Google Sheet** trước.

### “Hãy mở tab YouTube Studio trước khi chạy extension”

Chuyển sang đúng tab video trên YouTube Studio rồi chạy lại.

### Không đọc được Google Sheet

- Kiểm tra tên trang tính.
- Kiểm tra tài khoản Chrome có quyền xem Sheet.
- Hoặc đặt quyền Sheet là **Anyone with the link – Viewer**.
- Bấm lại **Test connect Google Sheet**.

### Không tự nhận diện được cột

Nhập trực tiếp chữ cột, ví dụ `B`, `C`, `D`, hoặc đổi header hàng đầu thành `language`, `title`, `description`, `subtitle`.

### Không thấy nút hoặc row ngôn ngữ trên YouTube

1. Reload tab YouTube Studio.
2. Mở lại phần **Phụ đề** của video.
3. Đóng hộp thoại đang mở.
4. Reload extension tại `chrome://extensions` nếu vừa cập nhật mã nguồn.

### Chạy xong có ngôn ngữ bị bỏ qua

Kiểm tra mã trong cột `language`. Mã phải khớp mã ngôn ngữ YouTube; dòng thiếu dữ liệu bắt buộc, ngôn ngữ đã tồn tại hoặc ngôn ngữ bị YouTube vô hiệu hóa có thể bị bỏ qua.

## 9. Kiểm tra kết quả

Sau khi extension hoàn tất:

1. Đọc thông báo tổng số thành công, lỗi và bỏ qua.
2. Kiểm tra vài ngôn ngữ trực tiếp trên YouTube Studio.
3. Với phụ đề, mở editor và kiểm tra thời gian cùng nội dung.
4. Nếu có lỗi và bạn là quản trị viên, mở **Xem log lỗi** rồi gửi phần `step` và `message` cho người phát triển.

Thông tin hỗ trợ hiển thị trong extension: `vuongkma.dev@gmail.com`.
