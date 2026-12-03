export default function Thanks() {
  return (
    <section id="thanks" className="thanks-band">
      <div className="container">
        <div className="thanks-band__inner" data-reveal>
          <p className="thanks__mark">With gratitude</p>
          <h2 className="thanks__title">
            Thank you for being part of my journey
          </h2>
          <p className="thanks__text">
            Đằng sau mỗi thành tựu là những người đã động viên, hỗ trợ và truyền
            cảm hứng. Cảm ơn bạn đã là một phần trong hành trình của mình và đã
            chia sẻ khoảnh khắc đặc biệt này.
          </p>
          <p className="thanks__text">
            Mình rất mong được gặp bạn trong ngày đặc biệt ấy.
          </p>
          <p className="thanks__sign">
            With gratitude,
            <span>Nguyễn Trọng Tín</span>
          </p>
          <div className="thanks__actions">
            <a className="btn btn--ivory" href="#rsvp">
              Xác nhận tham dự
            </a>
            <a className="btn btn--ghost-light" href="#home">
              Về đầu thiệp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
