export default function Card({ children, className = '', ...props }) {
  return <div className={`page-card ${className}`} {...props}>{children}</div>;
}
