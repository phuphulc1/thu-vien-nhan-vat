# thu-vien-nhan-vat

Trang web xem và tải nhân vật, anim, dự án: https://phuphulc1.github.io/thu-vien-nhan-vat/

| Trang | Thư mục | Nội dung |
|---|---|---|
| [Nhân vật](https://phuphulc1.github.io/thu-vien-nhan-vat/) | `index.html`, `data.json`, `thumbs/`, `avt/`, `pack/`, `c3d/` | Model nhân vật, avatar, ZIP từng con |
| [Anim](https://phuphulc1.github.io/thu-vien-nhan-vat/anims/) | `anims/` | Clip anim người, xem 3D, tải FBX |
| [Dự án](https://phuphulc1.github.io/thu-vien-nhan-vat/du-an/) | `du-an/` | 19 dự án mới nhất, xem 3D từng con |

`top.css` và `nav/` là phần đầu trang dùng chung cho Nhân vật và Dự án.

File gốc cho nút **Tải** ở trang Dự án nằm ở kho riêng: [du-an-files](https://github.com/phuphulc1/du-an-files).

## Cập nhật

Dữ liệu do máy tạo ra, không sửa tay. Chạy trong thư mục `CharLibrary`:

- `./sync.sh`: cập nhật trang Nhân vật từ Drive
- `./sync_duan.sh`: cập nhật trang Dự án và kho `du-an-files`
- `python xemthu.py`: xem thử trên máy ở http://127.0.0.1:8791/
