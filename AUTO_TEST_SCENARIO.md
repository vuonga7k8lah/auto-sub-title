# Kich ban test extension V11

## Du lieu test hien tai

- Video Studio: `https://studio.youtube.com/video/uU47kMt2kx8/edit`
- Google Sheet: `https://docs.google.com/spreadsheets/d/1xc2sYo5xYWsPMQ6cLRdzygWc5kC9ZscgBBiyTqS-jN8/edit?gid=0#gid=0`
- Cot ngon ngu: `B`
- Cot tieu de: `C`
- Cot mo ta/phu de: `D`

## Pre-check

1. Reload extension tai `chrome://extensions`.
2. Mo video Studio dung link tren.
3. Dong dialog phu de dang mo neu co.
4. Mo tab `Phu de` cua video.
5. Mo Side Panel extension.
6. Bam `Xem log loi`, neu co log cu thi bam `Xoa log loi`.

Pass khi:

- Trang Studio hien danh sach ngon ngu/phu de.
- Side Panel hien `Add Subtitle Youtube Ver11`.
- Khong co alert loi cu.

## TC01 - Doc Google Sheet va them tieu de/mo ta

Thao tac:

1. Trong Side Panel, chon `Them tieu de`.
2. Nhap link Google Sheet.
3. De trong ten trang tinh neu sheet dau tien la sheet can test.
4. Nhap cot:
   - `Cot ma ngon ngu`: `B`
   - `Cot tieu de`: `C`
   - `Cot mo ta`: `D`
5. Bam `Them tieu de`.

Pass khi:

- YouTube them cac ngon ngu co trong cot `B`.
- Moi ngon ngu co tieu de tu cot `C`.
- Moi ngon ngu co mo ta tu cot `D`.
- Alert ket thuc khong bao loi.

Fail can check:

- `Xem log loi`.
- Ma ngon ngu trong cot `B` co khop `test-id` YouTube khong.
- Ngon ngu da ton tai/bi YouTube disable thi tool se skip.

## TC02 - Cap nhat tieu de/mo ta da co

Thao tac:

1. Sua tam 1 tieu de trong Google Sheet.
2. Trong Side Panel, chon `Cap nhat tieu de`.
3. Nhap cung link va cot `B`, `C`, `D`.
4. Bam `Sua tieu de`.

Pass khi:

- Ngon ngu da co tren YouTube duoc update dung noi dung moi.
- Ngon ngu khong co tren YouTube bi skip, khong lam dung flow.

## TC03 - Them phu de chung tu cot D

Thao tac:

1. Dam bao cac ngon ngu da co title truoc.
2. Trong Side Panel, chon `Them phu de`.
3. Nhap link Google Sheet.
4. Cot phu de/noi dung: `D`.
5. Bam `Them phu de`.

Pass khi:

- Tool tao file SBV tu timestamp trong cot `D`.
- Chap nhan timestamp dang `00:00: text`, `1:02:03: text`, va loi co khoang trang nhu `48: 27: text`.
- Upload phu de cho cac ngon ngu chua co phu de.
- Alert cuoi co `So ngon ngu da xu ly`.

## TC04 - Them phu de theo tung ngon ngu

Thao tac:

1. Trong Side Panel, chon `Them phu de theo ngon ngu`.
2. Nhap link Google Sheet.
3. Cot ma ngon ngu: `B`.
4. Cot phu de: `D` hoac cot subtitle rieng.
5. Bam `Them phu de`.

Pass khi:

- Dong `ar` chi upload vao ngon ngu tieng A Rap.
- Dong `en` chi upload vao tieng Anh.
- Dong thieu phu de bi skip.

## TC05 - Them tat ca tren video moi

Thao tac:

1. Dung video moi/chua co ngon ngu dich.
2. Trong Side Panel, chon `Them tat ca`.
3. Nhap link Google Sheet.
4. Nhap cot `B`, `C`, `D`, va cot phu de `D`.
5. Bam `Them tat ca`.

Pass khi:

- Tool tao ngon ngu.
- Nhap title/mo ta.
- Upload phu de.
- Khong lap ngon ngu da co.

## TC06 - Log loi

Thao tac:

1. Co tinh nhap sai cot phu de, vi du `Z`.
2. Bam chay lenh.
3. Bam `Xem log loi`.

Pass khi:

- Co alert loi ro rang.
- Log co step, message, stack.
- Bam `Xoa log loi` thi log bien mat.

## Gioi han auto test

- Chrome connector khong dieu khien truc tiep duoc Side Panel extension.
- Khong mo duoc `chrome-extension://.../index.html` do Chrome automation policy.
- Phan bấm Side Panel can thao tac tay; phan xac minh trang YouTube/alert/log co the doc qua Chrome connector.
