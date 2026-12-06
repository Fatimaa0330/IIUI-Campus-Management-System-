export default function PageTitle({ title, subtitle = "IIUI Campus Management System" }) {
  return <div className="page-title"><h1>{title}</h1><p>{subtitle}</p></div>;
}
