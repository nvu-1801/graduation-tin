import { deleteJourneyAction, saveJourneyAction } from "@/app/admin/actions";
import type { AdminData } from "@/features/admin/data";

export function JourneyTab({ data }: { data: AdminData }) {
  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div className="admin-card">
        <h2>Thêm mốc hành trình</h2>
        <p>
          Chỉ thêm mốc có thật. Section hành trình sẽ tự ẩn nếu không có mốc nào được
          publish.
        </p>

        <form action={saveJourneyAction} className="admin-form">
          <div className="admin-form__row admin-form__row--3">
            <div className="admin-field">
              <label htmlFor="yearLabel">Năm / nhãn</label>
              <input id="yearLabel" name="yearLabel" className="input" maxLength={40} placeholder="2022" />
            </div>
            <div className="admin-field">
              <label htmlFor="journeyTitle">Tiêu đề</label>
              <input
                id="journeyTitle"
                name="title"
                className="input"
                maxLength={160}
                required
              />
            </div>
            <div className="admin-field">
              <label htmlFor="journeyOrder">Thứ tự</label>
              <input
                id="journeyOrder"
                name="displayOrder"
                className="input"
                type="number"
                defaultValue={0}
              />
            </div>
          </div>
          <div className="admin-field">
            <label htmlFor="journeyDescription">Mô tả</label>
            <textarea
              id="journeyDescription"
              name="description"
              className="textarea"
              maxLength={500}
            />
          </div>
          <label className="admin-check">
            <input type="checkbox" name="isPublished" defaultChecked />
            Công khai mốc này
          </label>
          <div>
            <button className="btn" type="submit" disabled={!data.event}>
              Thêm mốc
            </button>
          </div>
        </form>
      </div>

      <div className="admin-card">
        <h2>Các mốc hiện tại ({data.journey.length})</h2>
        {data.journey.length === 0 ? (
          <p className="admin-empty">Chưa có mốc nào. Section này đang ẩn trên thiệp.</p>
        ) : (
          <div style={{ display: "grid", gap: 14, marginTop: 14 }}>
            {data.journey.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: 14,
                  borderRadius: 10,
                  border: "1px solid var(--line)",
                  background: "#fff",
                }}
              >
                <form action={saveJourneyAction} className="admin-form" style={{ marginTop: 0 }}>
                  <input type="hidden" name="id" value={item.id} />
                  <div className="admin-form__row admin-form__row--3">
                    <div className="admin-field">
                      <label>Nhãn</label>
                      <input name="yearLabel" className="input" defaultValue={item.yearLabel} maxLength={40} />
                    </div>
                    <div className="admin-field">
                      <label>Tiêu đề</label>
                      <input name="title" className="input" defaultValue={item.title} maxLength={160} required />
                    </div>
                    <div className="admin-field">
                      <label>Thứ tự</label>
                      <input
                        name="displayOrder"
                        className="input"
                        type="number"
                        defaultValue={item.displayOrder}
                      />
                    </div>
                  </div>
                  <div className="admin-field">
                    <label>Mô tả</label>
                    <textarea
                      name="description"
                      className="textarea"
                      defaultValue={item.description}
                      maxLength={500}
                    />
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
                    <label className="admin-check">
                      <input type="checkbox" name="isPublished" defaultChecked={item.isPublished} />
                      Công khai
                    </label>
                    <button className="btn btn--ghost btn--sm" type="submit">
                      Lưu mốc
                    </button>
                  </div>
                </form>

                <details style={{ marginTop: 8 }}>
                  <summary style={{ cursor: "pointer", fontSize: 12, color: "var(--error)" }}>
                    Xóa mốc này
                  </summary>
                  <form action={deleteJourneyAction} style={{ marginTop: 8 }}>
                    <input type="hidden" name="id" value={item.id} />
                    <button className="btn btn--danger btn--sm" type="submit">
                      Xác nhận xóa
                    </button>
                  </form>
                </details>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
