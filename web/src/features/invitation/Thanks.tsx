export default function Thanks() {
  return (
    <section id="thanks" className="section thanks">
      <div className="container">
        <div data-reveal>
          <p className="thanks__mark">With gratitude</p>
          <h2 className="thanks__title">
            Cảm ơn bạn đã là một phần trong hành trình của mình
          </h2>
          <p className="thanks__text">
            Hẹn gặp bạn trong ngày đặc biệt này. Nếu bạn chưa xác nhận tham dự, hãy
            dành một phút để cho Tín biết nhé.
          </p>
          <div className="thanks__actions">
            <a className="btn" href="#rsvp">
              Xác nhận tham dự
            </a>
            <a className="btn btn--ghost" href="#home">
              Về đầu thiệp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
