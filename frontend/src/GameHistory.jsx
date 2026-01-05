import { useEffect, useState } from "react";
import "./GameHistory.css";

export default function GameHistory({ refreshKey }) {
  const limit = 10;
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetch(`http://localhost:8000/api/accounts/result/?limit=${limit}`)
      .then((res) => res.json())
      .then((data) => setHistory(data.results || []));
  }, [refreshKey]);

  return (
    <div className="card rounded-4 mt-3">
      <div className="card-header premium-header text-center fw-bold">
        Game History
      </div>

      <table className="table mb-0 text-center">
        <thead>
          <tr>
            <th>Period</th>
            <th>Number</th>
            <th>Big/Small</th>
            <th>Color</th>
          </tr>
        </thead>

        <tbody>
          {history.map((row, index) => (
            <tr key={row.period} className={index === 0 ? "new-row" : ""}>
              <td>{row.period}</td>
              <td className="fw-bold fs-5">{row.number}</td>
              <td>{row.size}</td>
              <td>
                <div className="d-flex justify-content-center gap-1">
                  {row.colors.map((c,i)=>(
                    <span key={i} className={`dot ${c}`}></span>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
