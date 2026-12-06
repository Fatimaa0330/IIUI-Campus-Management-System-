import { useEffect, useState } from "react";
import { api } from "../services/api";
import PageTitle from "../components/PageTitle";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import Message from "../components/Message";

export default function Results() {
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/results")
      .then(data => setResults(data.results || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const average = results.length
    ? (
        results.reduce((sum, item) => sum + Number(item.points || 0), 0)
        / results.length
      ).toFixed(2)
    : "0.00";

  return (
    <main className="container">
      <PageTitle
        title="Semester Results"
        subtitle="Your academic achievements and performance"
      />

      <Message text={error} />

      {results.length === 0 ? (
        <EmptyState text="No result has been published yet." />
      ) : (
        <>
          <div className="stats">
            <div className="stat">
              <span>📚</span>
              <b>{results.length}</b>
              <p>Subjects</p>
            </div>

            <div className="stat">
              <span>🏆</span>
              <b>{average}</b>
              <p>Average Grade Points</p>
            </div>

            <div className="stat">
              <span>📊</span>
              <b>
                {results.filter(item => item.grade).length}
              </b>
              <p>Published Grades</p>
            </div>
          </div>

          <section className="panel">
            <h3>Academic Performance</h3>
            <p className="hint">
              Your published semester result details.
            </p>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Marks</th>
                    <th>Grade</th>
                    <th>Grade Points</th>
                  </tr>
                </thead>

                <tbody>
                  {results.map(item => (
                    <tr key={item._id}>
                      <td>{item.course?.title || "Course"}</td>
                      <td>{item.marks}</td>
                      <td>
                        <span className="tag">{item.grade}</span>
                      </td>
                      <td>{item.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </main>
  );
}