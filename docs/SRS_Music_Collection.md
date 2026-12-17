# ĐẶC TẢ YÊU CẦU PHẦN MỀM VÀ NGHIỆP VỤ

## Dự án Music Collection

**Phiên bản:** 0.1 — bản dự thảo để thảo luận  
**Ngày lập:** 17/12/2026  
**Trạng thái:** Chưa phê duyệt; cần xác nhận các mục quyết định mở  
**Phạm vi:** Ứng dụng sưu tầm âm nhạc, merchandise và nền tảng mua bán  
**Đối tượng sử dụng tài liệu:** Chủ dự án, người phát triển, người thiết kế, kiểm thử viên và các bên liên quan.

> Tài liệu thể hiện yêu cầu và đề xuất thiết kế nghiệp vụ, không khẳng định chức năng đã được lập trình. Các quyết định chưa có chỉ dẫn của chủ dự án được ghi rõ là **chưa chốt** hoặc **đề xuất**. Thứ tự triển khai chỉ là đề xuất; chưa coi là cam kết phạm vi MVP.

## 1. Giới thiệu

### 1.1. Mục đích

Music Collection là nền tảng giúp người dùng khám phá âm nhạc và quản lý những vật phẩm gắn với nghệ sĩ, đồng thời tạo điều kiện để nghệ sĩ được duyệt giới thiệu tác phẩm và người bán được duyệt đưa sản phẩm tới người mua. Hệ thống hướng tới nhiều cộng đồng và dòng nhạc, chẳng hạn Rap, K-pop, V-pop, Indie và các thể loại khác, không giới hạn ở một cộng đồng.

Tài liệu xác định phạm vi, đối tượng sử dụng, quy tắc nghiệp vụ, yêu cầu chức năng và phi chức năng để làm cơ sở trao đổi, thiết kế giao diện, đối chiếu ERD, xây dựng API và nghiệm thu. Nếu tài liệu và mã nguồn khác nhau, cần làm rõ trước khi thay đổi: tài liệu này không tự chứng minh chức năng đã tồn tại.

### 1.2. Bài toán

Người yêu nhạc cần tra cứu album và các phiên bản khác nhau, theo dõi vật phẩm đã sở hữu hoặc muốn sở hữu, và tìm nơi bán phù hợp. Một bản phát hành có thể gồm nhiều phiên bản vật lý, trong khi cùng một phiên bản được nhiều cửa hàng bán với giá và hình ảnh khác nhau. Một hệ thống chỉ coi album trong danh mục là sản phẩm bán sẽ khó phản ánh sự khác biệt này.

Nền tảng vì vậy tách bạch thông tin mô tả chung, vật phẩm người dùng sở hữu và tin bán của cửa hàng. Người sưu tầm vẫn quản lý được một release chưa có cửa hàng nào bán. Nghệ sĩ và người bán được quản lý nội dung trong phạm vi được cấp quyền, còn admin điều phối xét duyệt và quản trị.

### 1.3. Mục tiêu và phạm vi sản phẩm

- Khám phá nghệ sĩ, nhóm phát hành, phiên bản phát hành, danh sách bài hát và merchandise.
- Quản lý bộ sưu tập và danh sách mong muốn của từng tài khoản.
- Tiếp nhận và duyệt đăng ký nghệ sĩ hoặc người bán độc lập.
- Hỗ trợ cửa hàng được duyệt quản lý tin bán, biến thể và đơn hàng của mình.
- Hỗ trợ khách hàng lựa chọn, đặt mua và theo dõi đơn hàng khi phân hệ mua bán được triển khai.
- Cung cấp công cụ quản trị danh mục, tài khoản, nội dung và báo cáo theo quyền được cấp.

**Ngoài phạm vi hiện tại:** chat; scraping lời bài hát; xuất bản lời bài hát khi chưa xác định nhà cung cấp và quyền; tự động tách microservice. Voucher, vận chuyển tích hợp, đổi trả, hoàn tiền, đối soát, push notification, ảnh đánh giá và các chức năng khác chưa được chốt trong bản này. Chưa coi chúng là không bao giờ triển khai.

### 1.4. Thuật ngữ

| Thuật ngữ       | Ý nghĩa và ranh giới                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------- |
| Artist          | Nghệ sĩ hoặc nhóm nghệ sĩ trong danh mục; không mặc định tương ứng 1–1 với tài khoản.                               |
| Master release  | Nhóm các bản phát hành có liên quan; không mặc định đồng nghĩa tuyệt đối với một album.                             |
| Release         | Phiên bản phát hành cụ thể, chẳng hạn CD thường, CD giới hạn, vinyl hoặc cassette; có thể có tracklist riêng.       |
| Merchandise     | Vật phẩm liên quan tới nghệ sĩ hoặc tác phẩm như áo, photocard hay lightstick. Phân loại chi tiết còn cần xác nhận. |
| Catalog item    | Mục danh mục đại diện cho một release hoặc một merchandise, không phải tin bán.                                     |
| Product         | Tin bán của một cửa hàng, có thể liên kết một catalog item.                                                         |
| Product variant | Biến thể bán thuộc product, mang thông tin giá và tồn kho tương ứng.                                                |
| Collection item | Một vật phẩm người dùng khai báo đang sở hữu, có thể liên kết danh mục hoặc tự nhập theo quy tắc được chốt.         |
| Wishlist item   | Một mục người dùng muốn sở hữu; không đồng nghĩa giỏ hàng hoặc đã mua.                                              |
| Application     | Hồ sơ đăng ký quyền nghệ sĩ hoặc quyền người bán, được xét duyệt theo từng loại.                                    |
| Store order     | Phần đơn hàng thuộc một cửa hàng trong trường hợp một đơn của người mua gồm nhiều cửa hàng.                         |

## 2. Các bên liên quan và phân quyền

### 2.1. Nhóm người dùng

| Nhóm                    | Mục tiêu                             | Phạm vi hoạt động dự kiến                                                         |
| ----------------------- | ------------------------------------ | --------------------------------------------------------------------------------- |
| Khách chưa đăng nhập    | Khám phá và tìm hiểu ứng dụng        | Xem nội dung công khai theo chính sách truy cập. Phạm vi xem cụ thể cần chốt.     |
| Người dùng đã đăng nhập | Quản lý sở thích, sở hữu và mua hàng | Quản lý bộ sưu tập, wishlist, giỏ, thông tin và đơn hàng của chính mình.          |
| Nghệ sĩ được duyệt      | Quản lý sự hiện diện nghệ sĩ         | Quản lý hồ sơ nghệ sĩ và tác phẩm được cấp quyền.                                 |
| Người bán được duyệt    | Vận hành cửa hàng                    | Quản lý cửa hàng, sản phẩm và phần đơn hàng thuộc quyền.                          |
| Admin                   | Vận hành và kiểm duyệt               | Xét duyệt, quản lý danh mục, nội dung, người dùng và báo cáo theo quyền được cấp. |

Một tài khoản có thể có đồng thời quyền người dùng, nghệ sĩ và người bán. Việc xác thực email không đồng nghĩa được duyệt artist/seller. Việc có một role cũng không đủ để sửa mọi tài nguyên thuộc role đó: backend phải kiểm tra quan hệ sở hữu hoặc quyền quản lý cụ thể.

### 2.2. Ma trận quyền nghiệp vụ

Ký hiệu: **Có** = được phép trong phạm vi tương ứng; **Sở hữu** = chỉ đối với tài nguyên thuộc quyền; **Theo phân quyền** = chỉ admin được cấp quyền tương ứng; **—** = không mặc định.

| Chức năng                     | Khách               | Người dùng         | Nghệ sĩ                                   | Người bán                     | Admin                                                     |
| ----------------------------- | ------------------- | ------------------ | ----------------------------------------- | ----------------------------- | --------------------------------------------------------- |
| Xem nội dung công khai        | Có, theo chính sách | Có                 | Có                                        | Có                            | Có                                                        |
| Bộ sưu tập và wishlist        | —                   | Sở hữu             | Sở hữu với tư cách người dùng             | Sở hữu với tư cách người dùng | Theo phân quyền; không mặc định được xem dữ liệu riêng tư |
| Nộp đơn artist/seller         | —                   | Có, theo điều kiện | Có thể nộp seller                         | Có thể nộp artist             | Theo quy trình vận hành                                   |
| Sửa hồ sơ nghệ sĩ/tác phẩm    | —                   | —                  | Chỉ tài nguyên được cấp quyền             | — nếu không có quyền artist   | Theo phân quyền                                           |
| Quản lý cửa hàng/tin bán      | —                   | —                  | Chỉ khi có quyền seller và quyền cửa hàng | Sở hữu                        | Theo phân quyền                                           |
| Đặt hàng, xem đơn mua         | —                   | Sở hữu             | Sở hữu                                    | Sở hữu                        | Theo phân quyền                                           |
| Xem và xử lý đơn cửa hàng     | —                   | —                  | Nếu có quyền seller phù hợp               | Chỉ đơn thuộc cửa hàng        | Theo phân quyền                                           |
| Duyệt hồ sơ, quản trị catalog | —                   | —                  | —                                         | —                             | Theo phân quyền                                           |

**Điểm chưa chốt:** cấp quyền nhân viên cửa hàng, nhiều admin với tập quyền chi tiết, cơ chế nghệ sĩ ủy quyền người quản lý và khả năng nghệ sĩ gửi đề xuất thay vì sửa trực tiếp nội dung catalog.

## 3. Nguyên tắc nghiệp vụ cốt lõi

**BR-01 — Danh mục độc lập với bán hàng.** Một release hoặc merchandise có thể tồn tại trong catalog dù chưa có product; người dùng vẫn có thể xem hoặc thêm vào collection/wishlist theo chính sách hiển thị.

**BR-02 — Một mục danh mục, nhiều tin bán.** Nhiều cửa hàng có thể tạo product liên kết cùng catalog item. Mỗi product thuộc cửa hàng cụ thể; giá, tồn và ảnh thực tế là dữ liệu của tin bán/biến thể, không ghi đè dữ liệu catalog.

**BR-03 — Release là phiên bản cụ thể.** Nhiều release có thể thuộc một master release; release có thể có tracklist, định dạng và thông tin ấn bản khác nhau. Không suy luận mọi release bắt buộc có cùng danh sách bài.

**BR-04 — Mục tự nhập.** SQL tham khảo cho phép collection, wishlist và product không liên kết catalog. Đây là khả năng thiết kế ban đầu; cần xác nhận các trường hợp nào được phép, cách tìm kiếm và kiểm duyệt trước triển khai.

**BR-05 — Đăng ký và xét duyệt độc lập.** Hồ sơ artist và seller có quy trình riêng; được duyệt một loại không tự động được duyệt loại khác. Trạng thái xác thực email và trạng thái xét duyệt là các khái niệm khác nhau.

**BR-06 — Phân quyền theo tài nguyên.** Người dùng không được đọc/sửa dữ liệu riêng của người khác; seller chỉ quản lý cửa hàng và đơn thuộc quyền, artist chỉ quản lý hồ sơ/tác phẩm được cấp quyền. Backend phải thực thi, không chỉ ẩn nút trên giao diện.

**BR-07 — Ảnh release và tin bán.** Release có tối đa một ảnh cho mỗi loại: bìa trước, bìa sau, đĩa và tổng quan; mỗi trường có thể trống. Product được có nhiều ảnh theo tin bán. Ảnh đánh giá chưa quyết định.

**BR-08 — Đánh giá khác nhau.** Đánh giá release phản ánh phiên bản trong danh mục; đánh giá product gắn trải nghiệm mua hàng. Điều kiện đủ để đánh giá product và chính sách sửa/xóa cần xác nhận.

**BR-09 — Ảnh và nội dung có nguồn.** Không mặc định dữ liệu, ảnh Discogs hoặc lời bài hát được phép dùng thương mại; chỉ tích hợp sau khi kiểm tra quyền, điều khoản và nguồn hợp lệ.

**BR-10 — Lịch sử giao dịch.** Thông tin cần thiết cho lịch sử đơn hàng phải được giữ ổn định theo giao dịch, không tự thay đổi chỉ vì seller cập nhật tiêu đề hoặc giá hiện tại. Quy tắc lưu chi tiết cần hoàn thiện khi thiết kế đơn hàng.

## 4. Phạm vi tính năng và ưu tiên đề xuất

| Nhóm                         | Mô tả                                           | Ưu tiên đề xuất | Phụ thuộc chính                                    |
| ---------------------------- | ----------------------------------------------- | --------------- | -------------------------------------------------- |
| Tài khoản, xác thực          | Đăng ký, xác nhận email, đăng nhập, Google      | Cao             | Nhà cung cấp email/OAuth, chính sách tài khoản     |
| Danh mục âm nhạc             | Artist, master, release, tracklist, merchandise | Cao             | Quy trình tạo/duyệt nội dung, nguồn dữ liệu hợp lệ |
| Sưu tầm                      | Collection, wishlist                            | Cao             | Tài khoản, catalog; quyết định mục tự nhập         |
| Đăng ký artist/seller        | Gửi hồ sơ, xét duyệt độc lập                    | Trung bình–cao  | Tài khoản, quy trình admin                         |
| Cửa hàng và listing          | Cửa hàng, product, biến thể, ảnh                | Trung bình–cao  | Seller đã duyệt, media storage                     |
| Giao dịch                    | Giỏ, checkout, đơn, thanh toán                  | Theo giai đoạn  | Giá/tồn kho, vận chuyển, thanh toán và chính sách  |
| Đánh giá, thông báo, báo cáo | Tương tác và quản lý vi phạm                    | Theo giai đoạn  | Nội dung, tài khoản và/hoặc đơn hàng               |

Các mức trên là hướng ưu tiên phục vụ thảo luận. Không có đủ căn cứ để xác định thanh toán, nghệ sĩ hay bán hàng bắt buộc thuộc MVP; chủ dự án cần quyết định.

## 5. Yêu cầu chức năng

Mỗi yêu cầu dưới đây là mục tiêu nghiệp vụ, không phải mô tả tính năng đã hoàn thành. Các điều kiện chưa được duyệt được đánh dấu **chưa chốt**.

### 5.1. Tài khoản và xác thực

| Mã         | Yêu cầu                                                                                                                                                           |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-AUTH-01 | Người dùng có thể đăng ký bằng email và mật khẩu, cung cấp thông tin cần thiết và được phản hồi khi dữ liệu không hợp lệ hoặc tài khoản không thể tạo.            |
| FR-AUTH-02 | Hệ thống gửi yêu cầu xác nhận tới email đăng ký; mã hoặc liên kết có thời hạn và phải được kiểm tra trước khi đánh dấu email đã xác nhận.                         |
| FR-AUTH-03 | Người dùng có thể yêu cầu gửi lại xác nhận trong giới hạn phù hợp; giới hạn số lần, thời gian chờ và thông báo chưa chốt.                                         |
| FR-AUTH-04 | Người dùng đăng nhập bằng email/mật khẩu; thông tin xác thực được kiểm tra ở backend, mật khẩu không lưu dạng rõ.                                                 |
| FR-AUTH-05 | Người dùng có thể đăng nhập Google bằng luồng OAuth phù hợp cho từng ứng dụng.                                                                                    |
| FR-AUTH-06 | Nếu email Google trùng tài khoản đã có, hệ thống không tự gộp chỉ vì trùng email. Luồng chứng minh quyền sở hữu, liên kết hoặc từ chối cần thiết kế và xác nhận.  |
| FR-AUTH-07 | Người dùng có thể đăng xuất; việc thu hồi phiên/token và xử lý nhiều thiết bị phải được xác định trong thiết kế bảo mật.                                          |
| FR-AUTH-08 | Người dùng có thể xem/cập nhật thông tin cá nhân trong phạm vi được phép. Chính sách đổi email, đổi mật khẩu và khôi phục mật khẩu cần hoàn thiện.                |
| FR-AUTH-09 | Backend kiểm tra tình trạng tài khoản, xác thực, role và quyền tài nguyên trước thao tác được bảo vệ. Mức yêu cầu email đã xác nhận theo từng thao tác chưa chốt. |

**Luồng đăng ký cơ bản:** người dùng nhập thông tin → hệ thống kiểm tra hợp lệ → tạo tài khoản theo trạng thái phù hợp → gửi email xác nhận → người dùng mở liên kết hoặc nhập mã → hệ thống kiểm tra tính hợp lệ, thời hạn và trạng thái sử dụng → ghi nhận xác nhận. Nếu gửi email thất bại, cần cho phép xử lý lại mà không giả định tài khoản chưa được tạo; thông báo cho người dùng phải rõ ràng.

**Tiêu chí nghiệm thu mẫu:** đăng ký thành công không đồng nghĩa là artist hoặc seller được duyệt; yêu cầu gửi lại tuân theo giới hạn đã thống nhất; email trùng giữa Google và tài khoản mật khẩu không dẫn tới việc gộp tự động.

### 5.2. Khám phá nghệ sĩ và danh mục

| Mã        | Yêu cầu                                                                                                                                            |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-CAT-01 | Người dùng xem danh sách và chi tiết nghệ sĩ công khai, gồm thông tin được phép hiển thị và tác phẩm liên quan nếu có.                             |
| FR-CAT-02 | Người dùng xem master release và các release liên quan; nếu release không thuộc master, cách trình bày phải được xác định.                         |
| FR-CAT-03 | Người dùng xem release cụ thể gồm thông tin định dạng, phiên bản và bốn loại ảnh nếu có. Thiếu ảnh không được làm trang lỗi.                       |
| FR-CAT-04 | Người dùng xem tracklist theo release, có thứ tự và thời lượng nếu dữ liệu tồn tại.                                                                |
| FR-CAT-05 | Người dùng xem merchandise và thông tin liên quan trong danh mục, kể cả khi chưa có tin bán.                                                       |
| FR-CAT-06 | Người dùng tìm kiếm theo từ khóa nghệ sĩ, tác phẩm, release và merchandise; bộ lọc, ngôn ngữ tìm kiếm và cách xếp hạng chưa chốt.                  |
| FR-CAT-07 | Trang catalog có thể hiển thị các tin bán đang đủ điều kiện liên quan; các tin bán khác cửa hàng không bị gộp thành một mức giá hay tồn kho chung. |
| FR-CAT-08 | Admin có quyền quản trị catalog trong phạm vi được cấp; cần xác định quy trình tạo, sửa, ẩn, gộp trùng và lịch sử thay đổi.                        |
| FR-CAT-09 | Khi tham khảo hoặc nhập nội dung từ bên ngoài, hệ thống phải có phương án quản lý nguồn và quyền sử dụng phù hợp trước khi công bố.                |

**Tiêu chí nghiệm thu mẫu:** một release chưa có product vẫn truy cập được nếu được công khai; hai cửa hàng bán cùng release hiển thị hai tin bán riêng; tracklist của hai release cùng master có thể khác nhau.

### 5.3. Bộ sưu tập và wishlist

| Mã        | Yêu cầu                                                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-COL-01 | Người dùng đăng nhập có thể thêm một catalog item vào collection, xem, cập nhật và xóa mục thuộc quyền mình.                                                        |
| FR-COL-02 | Collection có thể lưu thông tin về vật phẩm như số lượng, tình trạng, ghi chú hoặc giá mua nếu các trường được chấp thuận; không đồng nhất với dữ liệu của product. |
| FR-COL-03 | Người dùng có thể quản lý chế độ riêng tư/công khai của collection theo mức độ được thiết kế; trường riêng tư không được lộ qua API công khai.                      |
| FR-COL-04 | Người dùng có thể thêm, xem và xóa wishlist item của mình; tùy chọn thứ tự ưu tiên, chống trùng và chia sẻ chưa chốt.                                               |
| FR-COL-05 | Hệ thống xem xét hỗ trợ vật phẩm tự nhập không có catalog item. Các yêu cầu nhận diện, chỉnh sửa và chuyển sang catalog chưa chốt.                                  |
| FR-COL-06 | Xóa một mục khỏi collection hoặc wishlist không được xóa release, merchandise hay tin bán gốc.                                                                      |

**Luồng thêm vào collection:** người dùng mở một release hoặc merchandise → chọn thêm vào bộ sưu tập → nhập thông tin cá nhân nếu cần → hệ thống xác thực, kiểm tra dữ liệu và tạo mục thuộc tài khoản → phản hồi kết quả. Nếu chưa đăng nhập, giao diện hướng dẫn đăng nhập; không làm mất ý định thao tác nếu có thể hỗ trợ.

### 5.4. Đăng ký và xét duyệt nghệ sĩ, người bán

| Mã        | Yêu cầu                                                                                                                                                                  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-APP-01 | Người dùng nộp đơn artist với thông tin chứng minh phù hợp. Danh sách giấy tờ và cách xác minh chưa chốt.                                                                |
| FR-APP-02 | Người dùng nộp đơn seller độc lập; artist có thể yêu cầu seller khi đăng ký hoặc ở thời điểm khác.                                                                       |
| FR-APP-03 | Hệ thống lưu trạng thái và lịch sử xử lý cần thiết cho từng loại đơn; đề xuất các trạng thái: chờ duyệt, cần bổ sung, được duyệt, từ chối. Quy tắc nộp lại cần xác nhận. |
| FR-APP-04 | Admin có quyền xem, yêu cầu bổ sung, chấp thuận hoặc từ chối đơn và ghi nhận người xử lý, thời gian, lý do phù hợp.                                                      |
| FR-APP-05 | Người nộp đơn xem được trạng thái và thông tin phản hồi cho đơn của mình; không xem được hồ sơ người khác.                                                               |
| FR-APP-06 | Sau khi duyệt, quyền và liên kết tài nguyên được cấp theo giao dịch nhất quán; từ chối seller không tự động ảnh hưởng artist.                                            |
| FR-APP-07 | Hệ thống cần quy trình khi quyền bị đình chỉ hoặc thu hồi; tác động tới sản phẩm đang bán và đơn đang xử lý chưa chốt.                                                   |

**Luồng xét duyệt:** nộp đơn → kiểm tra điều kiện → admin tiếp nhận → duyệt, yêu cầu bổ sung hoặc từ chối → ghi quyết định và thông báo → chỉ cấp quyền tương ứng khi được duyệt. Nếu người dùng nộp cả hai loại, mỗi đơn có trạng thái và quyết định riêng.

### 5.5. Cửa hàng, product và biến thể

| Mã         | Yêu cầu                                                                                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-SELL-01 | Seller được duyệt có thể thiết lập và quản lý cửa hàng thuộc quyền. Số cửa hàng mỗi tài khoản và thông tin bắt buộc chưa chốt.                                      |
| FR-SELL-02 | Seller có thể tạo, sửa, ẩn và quản lý product của cửa hàng; không thể chỉnh sửa product của cửa hàng khác.                                                          |
| FR-SELL-03 | Product có thể liên kết catalog item và lưu mô tả, tình trạng, ảnh thực tế riêng. Khả năng đăng tin tự nhập cần xác nhận.                                           |
| FR-SELL-04 | Product có ít nhất một phương án bán có giá, đơn vị tiền và số lượng tồn theo quy tắc công bố. Điều kiện biến thể mặc định và các thuộc tính size/màu cần xác nhận. |
| FR-SELL-05 | Giá không âm, số lượng tồn không âm; các thay đổi tồn do đặt/hủy hàng phải nhất quán khi có nhiều người mua cùng lúc.                                               |
| FR-SELL-06 | Seller tải nhiều ảnh product, sắp xếp thứ tự và xóa ảnh theo quyền; cần quy định giới hạn ảnh, định dạng và kích thước.                                             |
| FR-SELL-07 | Cần quy trình trạng thái tin bán từ nháp đến công khai và xử lý khi vi phạm. Việc mọi product có phải chờ admin duyệt chưa chốt.                                    |
| FR-SELL-08 | Giá/tồn công khai phải có nguồn gốc từ biến thể của tin bán, không thay đổi giá/tồn ở catalog.                                                                      |

### 5.6. Giỏ hàng, đơn hàng và thanh toán

| Mã        | Yêu cầu                                                                                                                                                         |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-COM-01 | Người dùng có thể thêm biến thể đủ điều kiện vào giỏ, cập nhật số lượng hoặc xóa. Giỏ không tự bảo đảm giữ hàng nếu chưa có chính sách đặt giữ.                 |
| FR-COM-02 | Trước checkout, hệ thống kiểm tra lại trạng thái sản phẩm, giá, tiền tệ, số lượng và tồn; thông báo sự thay đổi để người mua xác nhận.                          |
| FR-COM-03 | Người mua cung cấp địa chỉ nhận hàng và xác nhận chi tiết đơn; hệ thống lưu bản chụp thông tin cần thiết cho lịch sử.                                           |
| FR-COM-04 | Khi giỏ có nhiều cửa hàng, hệ thống cần xác định đơn tổng và phần đơn theo cửa hàng; phí vận chuyển, chiết khấu và chia thanh toán chưa chốt.                   |
| FR-COM-05 | Đặt hàng phải có cơ chế nhất quán khi nhiều yêu cầu tranh chấp cùng tồn kho; tránh tồn âm và đơn trùng do gửi lại yêu cầu.                                      |
| FR-COM-06 | Người mua xem đơn của mình; seller chỉ xem và xử lý phần đơn thuộc cửa hàng của mình; admin truy cập theo quyền.                                                |
| FR-COM-07 | Hệ thống hỗ trợ ghi nhận kết quả thanh toán khi tích hợp nhà cung cấp được chọn; phải xác thực callback, xử lý gửi lặp và đối soát theo thiết kế được duyệt.    |
| FR-COM-08 | Trạng thái đơn, trạng thái thanh toán, chuyển trạng thái, hủy đơn, hoàn tiền và xử lý thất bại chưa được chốt; không mặc định áp dụng quy tắc của nhà cung cấp. |

**Luồng checkout dự kiến:** chọn sản phẩm từ giỏ → cung cấp địa chỉ → hệ thống kiểm tra lại sản phẩm, giá và tồn → người mua xác nhận → backend tạo giao dịch/đơn theo phương án quản lý tồn đã thống nhất → chuyển đến hoặc ghi nhận thanh toán theo phương thức được chọn → cập nhật trạng thái sau khi xác minh. Nếu một phần giỏ không còn hợp lệ, phải thông báo rõ và cho phép người mua xem lại; chính sách xử lý một phần chưa chốt.

**Tiêu chí nghiệm thu mẫu:** hai yêu cầu đặt cùng sản phẩm cuối không được cùng làm tồn âm; seller A không xem được phần đơn của seller B; giao dịch thanh toán gửi callback lặp không được ghi nhận thanh toán hai lần.

### 5.7. Đánh giá, thông báo và báo cáo

| Mã        | Yêu cầu                                                                                                                                                                       |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-ENG-01 | Người dùng có thể đánh giá release trong catalog theo thang điểm và quy tắc sử dụng được xác nhận. Đánh giá này không yêu cầu mặc định phải có giao dịch.                     |
| FR-ENG-02 | Đánh giá product là loại riêng, gắn với lần mua đủ điều kiện; backend kiểm tra quyền người mua và trạng thái đơn trước khi chấp nhận. Điều kiện chính xác chưa chốt.          |
| FR-ENG-03 | Hệ thống hỗ trợ báo cáo nội dung hoặc đối tượng vi phạm; phải có cơ chế xác định loại, đối tượng và người gửi, đồng thời hạn chế lộ dữ liệu riêng.                            |
| FR-ENG-04 | Người dùng nhận thông báo phù hợp như kết quả xét duyệt hoặc thay đổi đơn hàng khi các luồng tương ứng được triển khai; có thể xem trạng thái đã đọc nếu tính năng được chọn. |
| FR-ENG-05 | Admin xử lý báo cáo theo quyền và ghi nhận kết quả; quy trình khiếu nại và thời gian xử lý chưa chốt.                                                                         |
| FR-ENG-06 | Chưa yêu cầu ảnh đánh giá, chat, push notification hay Socket.IO trong phiên bản yêu cầu hiện tại.                                                                            |

### 5.8. Quản trị

| Mã        | Yêu cầu                                                                                                                                                 |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-ADM-01 | Admin được cấp quyền có thể tìm kiếm, xem và xử lý đơn đăng ký artist/seller.                                                                           |
| FR-ADM-02 | Admin có thể quản trị tài khoản, trạng thái truy cập và nội dung theo quyền; phải có lý do và lưu vết cho thao tác quan trọng theo chính sách đã duyệt. |
| FR-ADM-03 | Admin quản trị catalog và product theo quy trình xác định; không tự động cấp quyền sửa catalog cho mọi seller.                                          |
| FR-ADM-04 | Admin xem đơn hàng, thanh toán và báo cáo theo phạm vi quyền; che hoặc hạn chế dữ liệu cá nhân không cần thiết.                                         |
| FR-ADM-05 | Hệ thống cần theo dõi thao tác quan trọng và khả năng truy xuất trách nhiệm; phạm vi, thời gian lưu và công cụ chưa chốt.                               |

## 6. Quy trình và trạng thái cần thống nhất

### 6.1. Trạng thái đơn đăng ký

Đề xuất để thảo luận: `pending` → `needs_info` → `pending` khi bổ sung → `approved` hoặc `rejected`. Admin cũng có thể quyết định từ `pending` theo quy trình được duyệt. Mỗi thay đổi cần ghi người thực hiện và thời điểm. Giới hạn số đơn đang mở, quyền sửa hồ sơ đã gửi và số lần nộp lại chưa được xác nhận.

### 6.2. Trạng thái product

Đề xuất phân biệt nháp, chờ duyệt nếu áp dụng, đang hiển thị, đã ẩn và bị từ chối. Chưa quyết định mọi tin bán có phải duyệt hay không, ai được chuyển trạng thái và điều kiện seller bị đình chỉ. Không chuyển thành ràng buộc database cố định trước khi chốt.

### 6.3. Đơn hàng và thanh toán

Cần thiết kế riêng hai vòng đời: đơn hàng phản ánh xử lý và giao nhận; thanh toán phản ánh nỗ lực và kết quả thanh toán. Trạng thái của hai vòng đời có liên quan nhưng không đồng nhất. Cần chốt đặt giữ tồn khi nào, thời gian hết hạn, quyền hủy, các trạng thái giao hàng và cách phục hồi sau lỗi trước khi triển khai.

## 7. Yêu cầu dữ liệu và tích hợp

### 7.1. Mô hình khái niệm

- Một artist có thể liên quan nhiều master release và nhiều release; tác phẩm có thể có nhiều nghệ sĩ tham gia với credit khác nhau.
- Một master release có thể nhóm nhiều release; mỗi release có danh sách bài theo thứ tự riêng. Mô hình bài hát độc lập dùng chung giữa các release chưa chốt.
- Một catalog item đại diện một release hoặc một merchandise. Collection, wishlist và product liên kết catalog nếu dùng dữ liệu chung; trường hợp tự nhập còn cần xác nhận.
- Một cửa hàng có thể có nhiều product; một product có nhiều variant và nhiều ảnh. Nhiều product từ các cửa hàng khác nhau có thể trỏ cùng một catalog item.
- Một người mua có thể có nhiều đơn; một đơn có thể được chia thành nhiều phần theo cửa hàng, mỗi phần có các dòng hàng. Quy tắc thanh toán và chia phí chưa chốt.
- Quan hệ quản lý nghệ sĩ/cửa hàng và quyền của admin cần được mô hình hóa sao cho kiểm tra được quyền trên từng tài nguyên.

Đây là mô hình khái niệm, không phải phê duyệt toàn bộ SQL tham khảo. Khi đối chiếu ERD cần đánh giá thêm khóa, ràng buộc, lịch sử, chỉ mục, tính riêng tư và các trường hợp thiếu dữ liệu.

### 7.2. Ảnh và lưu trữ

Ảnh release gồm `front_cover_image_key`, `back_cover_image_key`, `disc_image_key`, `overview_image_key`; mỗi loại 0 hoặc 1 ảnh. Product có nhiều ảnh của cửa hàng. Không thêm bảng chỉ để lưu bốn ảnh release. SQL tham khảo đang lưu URL ở product image; lựa chọn object key và cách phục vụ ảnh cần xem xét khi chốt provider.

Cloudflare R2, Cloudinary và S3 mới là các lựa chọn từng được nghiên cứu, chưa có nhà cung cấp được phê duyệt. Cần xác định quyền upload, xác thực tệp, giới hạn dung lượng, quyền xem, thời hạn URL, quản lý xóa và chi phí. Không lưu khóa bí mật hoặc URL có quyền truy cập dài hạn trong frontend.

### 7.3. Tích hợp ngoài

| Tích hợp                | Mục đích                                  | Trạng thái quyết định                                                            |
| ----------------------- | ----------------------------------------- | -------------------------------------------------------------------------------- |
| Email                   | Xác nhận tài khoản và thông báo cần thiết | Chưa chọn nhà cung cấp; yêu cầu giới hạn gửi và bảo vệ token.                    |
| Google OAuth            | Đăng nhập Google                          | Cần cấu hình cho mobile/web và quyết định luồng liên kết an toàn.                |
| Discogs hoặc nguồn khác | Tham khảo hoặc nhập dữ liệu âm nhạc       | Chưa phê duyệt tích hợp, cần kiểm tra quyền và điều khoản trước.                 |
| Lời bài hát             | Nội dung bài hát                          | Chưa chọn nhà cung cấp/giấy phép; chưa được phép mặc định scraping hoặc công bố. |
| Payment                 | Xử lý thanh toán                          | Chưa chọn nhà cung cấp, hình thức, phí hoặc quy trình callback.                  |
| Media storage           | Lưu và phục vụ ảnh                        | Chưa chọn nhà cung cấp, chính sách công khai/riêng tư.                           |

## 8. Yêu cầu phi chức năng

| Mã          | Nhóm           | Yêu cầu hoặc việc cần chốt                                                                                                                                               |
| ----------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| NFR-SEC-01  | Xác thực       | Mật khẩu được băm bằng thuật toán phù hợp; token xác nhận có thời hạn, chỉ dùng theo mục đích và được bảo vệ. Thông số bảo mật cụ thể cần thiết kế.                      |
| NFR-SEC-02  | Phân quyền     | Mọi API nhạy cảm kiểm tra xác thực, role, trạng thái và quyền trên tài nguyên ở server; kiểm thử truy cập chéo giữa tài khoản/cửa hàng.                                  |
| NFR-SEC-03  | Bí mật         | Dùng biến môi trường và secret manager phù hợp; không commit `.env`, token, mật khẩu hoặc kết nối thật; frontend không chứa bí mật server.                               |
| NFR-SEC-04  | Truyền dữ liệu | Kết nối production dùng HTTPS/TLS phù hợp cho client và các dịch vụ; xác thực và chính sách truy cập theo môi trường.                                                    |
| NFR-PRIV-01 | Riêng tư       | Tách dữ liệu công khai và riêng tư; chỉ thu thập/chia sẻ thông tin cá nhân cần thiết. Chính sách xóa dữ liệu và thời hạn lưu cần xác định.                               |
| NFR-REL-01  | Nhất quán      | Đơn hàng và tồn kho cần giao dịch hoặc cơ chế nhất quán thích hợp; thiết kế idempotency cho thao tác có thể được gửi lại.                                                |
| NFR-REL-02  | Phụ thuộc      | Phân biệt health của tiến trình với readiness của PostgreSQL/Redis/Kafka; xác định hành vi khi dịch vụ ngoài không sẵn sàng. Không yêu cầu mọi endpoint phụ thuộc Kafka. |
| NFR-PERF-01 | Hiệu năng      | Cần đặt mục tiêu đo được cho thời gian phản hồi, số người dùng, tải tìm kiếm và kích thước trang sau khi có số liệu; chưa tự áp đặt con số.                              |
| NFR-OPS-01  | Quan sát       | Ghi log có cấu trúc, theo dõi lỗi và các tác vụ quan trọng; tránh ghi token, mật khẩu hoặc dữ liệu nhạy cảm vào log. Công cụ và thời hạn lưu chưa chốt.                  |
| NFR-OPS-02  | Sao lưu        | Xác định chiến lược sao lưu, phục hồi và kiểm tra khôi phục cho dữ liệu quan trọng; mục tiêu RPO/RTO chưa chốt.                                                          |
| NFR-ACC-01  | Dễ sử dụng     | Giao diện có trạng thái tải/lỗi/rỗng, hướng dẫn thao tác rõ ràng; hỗ trợ các yêu cầu tiếp cận phù hợp trên mobile và web.                                                |
| NFR-TEST-01 | Kiểm thử       | Có kiểm thử cho xác thực, phân quyền theo tài nguyên, catalog, collection và giao dịch quan trọng; kiểm thử tích hợp trên môi trường thử nghiệm riêng.                   |

## 9. Kiến trúc và trạng thái hiện tại

**Định hướng đã chọn:** monorepo pnpm + Turborepo; mobile React Native/Expo; web admin React + Vite; backend NestJS theo modular monolith; PostgreSQL với Prisma dự kiến; Redis qua ioredis; Kafka qua kafkajs. Neon và các nhà cung cấp cloud là phương án cần cấu hình riêng theo môi trường.

Backend chia theo ranh giới nghiệp vụ; phần nội bộ chung nằm tại `apps/api/src/common` khi cần, tích hợp kỹ thuật tại `apps/api/src/infrastructure`. Phase 2 có thể xem xét tách một số dịch vụ dựa trên nhu cầu thực tế; không mặc định mỗi module là microservice. Redis và Kafka không tự biến hệ thống thành microservice.

**Những gì đã xác nhận trong trao đổi:** PostgreSQL local đã báo healthy và Prisma thực thi truy vấn kiểm tra; người dùng xác nhận Redis local và kết nối ioredis trả `PONG`. Điều này chỉ xác nhận kết nối tại thời điểm kiểm tra, không chứng minh chức năng nghiệp vụ đã hoàn thành. Kafka để sau; Socket.IO để sau khi có nhu cầu realtime.

**Hiện trạng mã:** ứng dụng là bộ khung; Prisma schema chưa có model nghiệp vụ; SQL/ERD trong `docs/database` là tài liệu tham khảo, chưa được áp dụng theo tài liệu này. Chưa mặc định có đăng nhập, phân quyền, checkout, consumer Kafka, outbox hoặc kiểm thử nghiệp vụ hoàn chỉnh.

## 10. Các trường hợp sử dụng chính

### UC-01 — Thêm release vào bộ sưu tập

- **Tác nhân:** Người dùng đã đăng nhập.
- **Điều kiện trước:** Release có thể xem và có mục catalog phù hợp; người dùng có quyền tạo collection item.
- **Luồng chính:** Mở release → chọn thêm vào collection → cung cấp thông tin cá nhân nếu được yêu cầu → xác nhận → backend kiểm tra và lưu mục thuộc tài khoản → hiển thị kết quả.
- **Ngoại lệ:** Chưa đăng nhập; dữ liệu không hợp lệ; release không còn hiển thị; lưu thất bại. Quy tắc thêm trùng và số lượng cần chốt.
- **Kết quả:** Một collection item thuộc người dùng được lưu; không tạo tin bán hoặc thay đổi thông tin release.

### UC-02 — Đăng ký artist và seller

- **Tác nhân:** Người dùng; admin xét duyệt.
- **Điều kiện trước:** Người dùng có tài khoản hợp lệ; yêu cầu xác nhận email trước khi nộp chưa chốt.
- **Luồng chính:** Chọn đăng ký artist và, nếu muốn, đăng ký seller → điền hồ sơ tương ứng → gửi → admin xử lý độc lập từng đơn → hệ thống ghi trạng thái và phản hồi.
- **Ngoại lệ:** Thiếu thông tin, hồ sơ cần bổ sung, có đơn đang xử lý, một đơn được duyệt và đơn còn lại bị từ chối.
- **Kết quả:** Chỉ cấp quyền theo quyết định cho từng loại và liên kết đúng tài nguyên được quản lý.

### UC-03 — Đăng tin bán cho một release

- **Tác nhân:** Seller được duyệt và có quyền quản lý cửa hàng.
- **Điều kiện trước:** Cửa hàng được phép hoạt động; release/catalog item có thể chọn hoặc cho phép tự nhập theo quy tắc đã chốt.
- **Luồng chính:** Chọn catalog item → nhập mô tả, tình trạng và ảnh sản phẩm thực tế → thiết lập biến thể, giá và tồn → lưu nháp hoặc gửi công khai theo quy trình → xem lại tin bán.
- **Ngoại lệ:** Không có quyền cửa hàng; giá hoặc tồn không hợp lệ; ảnh không đạt yêu cầu; tin cần duyệt hoặc bị từ chối.
- **Kết quả:** Product thuộc cửa hàng, liên kết catalog nếu có; không sửa giá hay ảnh mô tả chung của release.

### UC-04 — Mua hàng từ nhiều cửa hàng

- **Tác nhân:** Người dùng đã đăng nhập; các seller liên quan.
- **Điều kiện trước:** Giỏ có sản phẩm còn được phép bán; chính sách thanh toán/giao hàng và tồn đã chốt.
- **Luồng chính:** Xem giỏ → kiểm tra lại giá/tồn → nhập địa chỉ → xem tổng và các phần theo cửa hàng → xác nhận → hệ thống tạo đơn theo quy tắc giao dịch → xử lý thanh toán.
- **Ngoại lệ:** Hết hàng, giá đổi, thanh toán thất bại, yêu cầu gửi lặp hoặc một cửa hàng không thể thực hiện. Chính sách tách/hủy từng phần cần quyết định.
- **Kết quả:** Người mua xem đơn của mình; từng seller chỉ thấy phần được phép; thông tin lịch sử được bảo toàn theo giao dịch.

### UC-05 — Đánh giá sau mua

- **Tác nhân:** Người mua.
- **Điều kiện trước:** Có dòng hàng thuộc người mua và đạt trạng thái đủ điều kiện đã thống nhất.
- **Luồng chính:** Chọn dòng hàng → nhập điểm và nhận xét → backend kiểm tra quyền/điều kiện → lưu đánh giá product.
- **Ngoại lệ:** Không phải chủ đơn, chưa đủ điều kiện hoặc đã đánh giá nếu chính sách chỉ cho phép một lần.
- **Kết quả:** Đánh giá gắn với giao dịch, tách biệt đánh giá release; ảnh review chưa nằm trong yêu cầu.

## 11. Kế hoạch nghiệm thu và kiểm thử

| Nhóm kiểm thử | Trường hợp quan trọng                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Tài khoản     | Đăng ký hợp lệ/không hợp lệ; xác nhận hết hạn; gửi lại có giới hạn; email Google trùng không tự gộp.                            |
| Quyền         | User A không đọc collection riêng của B; seller A không sửa product hoặc xem đơn của B; artist chỉ sửa tác phẩm được cấp quyền. |
| Catalog       | Release không có seller vẫn xem/thêm collection; hai seller có listing riêng; các phiên bản có tracklist khác nhau.             |
| Ảnh           | Bốn trường release có thể trống; ảnh product thuộc tin bán; không lộ ảnh riêng qua URL không phù hợp.                           |
| Đăng ký       | Artist và seller được xử lý độc lập; từ chối một đơn không cấp quyền tương ứng hoặc làm đổi trạng thái đơn còn lại.             |
| Checkout      | Giá/tồn thay đổi trước checkout; hai yêu cầu cạnh tranh tồn cuối; seller chỉ nhìn phần đơn của mình.                            |
| Thanh toán    | Callback giả, callback lặp, lỗi mạng và trạng thái không khớp sau khi chọn nhà cung cấp.                                        |
| Hạ tầng       | Kiểm tra kết nối và tình huống PostgreSQL/Redis không sẵn sàng; Kafka chỉ kiểm thử khi thực sự đưa vào phạm vi.                 |

Các kiểm thử trên là kế hoạch, chưa tồn tại mặc định trong repository. Mỗi yêu cầu cần thêm dữ liệu thử, kết quả mong đợi và điều kiện môi trường khi chuyển thành test case.

## 12. Rủi ro và điểm cần ra quyết định

| Mã   | Vấn đề cần xác nhận                                                                                  | Ảnh hưởng                                                      |
| ---- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Q-01 | MVP gồm những chức năng nào, khách không đăng nhập xem được gì?                                      | Quyết định thứ tự màn hình, API, model và kiểm thử.            |
| Q-02 | Mục tự nhập được cho phép trong collection, wishlist, product đến mức nào?                           | Ảnh hưởng ràng buộc catalog, tìm kiếm và kiểm duyệt.           |
| Q-03 | Có cần bài hát độc lập dùng chung giữa nhiều release, credit bài hát và version riêng không?         | Ảnh hưởng trực tiếp thiết kế track, artist và quan hệ release. |
| Q-04 | Một tài khoản được quản lý bao nhiêu artist/cửa hàng? Có nhân viên và ủy quyền không?                | Ảnh hưởng role, ownership và lịch sử phân quyền.               |
| Q-05 | Hồ sơ đăng ký yêu cầu dữ liệu gì, ai duyệt, được nộp lại và đình chỉ thế nào?                        | Ảnh hưởng bảo mật hồ sơ và vòng đời quyền.                     |
| Q-06 | Product có phải kiểm duyệt trước khi hiển thị? Có hỗ trợ hàng cũ, tình trạng, size/màu như thế nào?  | Ảnh hưởng trạng thái tin bán, variant và trải nghiệm seller.   |
| Q-07 | Số lượng tiền tệ, khu vực bán, giá và cách tính phí?                                                 | Ảnh hưởng catalog, checkout, tính tiền và báo cáo.             |
| Q-08 | Phương thức thanh toán/giao hàng, giữ tồn, hủy/hoàn và vận hành nhiều cửa hàng?                      | Ảnh hưởng độ nhất quán giao dịch và phạm vi tích hợp.          |
| Q-09 | Người dùng được đánh giá product ở trạng thái đơn nào? Có thể sửa/xóa, chấm nhiều lần hoặc thêm ảnh? | Ảnh hưởng quy tắc review và dữ liệu liên quan.                 |
| Q-10 | Bộ sưu tập/wishlist công khai theo cấp nào? Trường nào phải luôn riêng tư?                           | Ảnh hưởng API, chia sẻ và bảo vệ dữ liệu.                      |
| Q-11 | Provider email, storage, payment; nguồn dữ liệu âm nhạc và giấy phép sử dụng?                        | Phụ thuộc bên thứ ba, chi phí và quyền sử dụng.                |
| Q-12 | Chỉ tiêu hiệu năng, mức sẵn sàng, sao lưu, retention, yêu cầu pháp lý và ngân sách?                  | Ảnh hưởng lựa chọn triển khai và vận hành.                     |
| Q-13 | Google/email liên kết bằng phương pháp xác minh nào; chính sách khôi phục tài khoản và phiên?        | Ảnh hưởng bảo mật và trải nghiệm đăng nhập.                    |
| Q-14 | Định nghĩa sự kiện, độ tin cậy, retry, idempotency và outbox khi bắt đầu Kafka?                      | Không thể giả định có bảo đảm sự kiện chỉ vì có producer.      |

## 13. Đề xuất bước tiếp theo

1. Chủ dự án xem và xác nhận mục tiêu, đối tượng, phạm vi và các quy tắc đã mô tả; ưu tiên trả lời các câu hỏi ảnh hưởng trực tiếp MVP.
2. Chọn một lát cắt nghiệp vụ đầu tiên; làm rõ quy trình và tiêu chí nghiệm thu trước khi mã hóa.
3. Đối chiếu từng yêu cầu đã thống nhất với SQL/ERD tham khảo: thực thể, quan hệ, ràng buộc, quyền và trường hợp biên; ghi nhận thay đổi đề xuất.
4. Thiết kế Prisma schema và migration cho phạm vi đã chốt; thử trên database local riêng trước khi áp dụng ở môi trường khác.
5. Thiết kế API, giao diện và test, sau đó triển khai theo từng bước có thể kiểm chứng.

## Phụ lục A. Liên kết với nguồn trong dự án

- `docs/database/schema-reference.sql` và `docs/database/ERD.drawio`: thiết kế database tham khảo, chưa phải đặc tả đã phê duyệt.
- `apps/api/prisma/schema.prisma`: cấu hình Prisma hiện tại; kiểm tra nội dung thực tế trước khi thiết kế migration.
- `README.md` và `STRUCTURE.md`: hướng dẫn bộ khung, có thể cần cập nhật theo trạng thái thực tế.
- Những yêu cầu về vai trò, bốn ảnh release, phạm vi chat, lời bài hát và kiến trúc được tổng hợp từ chỉ dẫn của chủ dự án trong cuộc trao đổi.
