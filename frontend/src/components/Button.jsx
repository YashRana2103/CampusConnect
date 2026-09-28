export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = 'button';
  const variants = {
    primary: 'primary',
    secondary: 'secondary',
    completion: 'completion',
    outline: 'outline',
    ghost: 'outline',
    danger: 'danger',
  };
  return (
    <button className={`${base} ${variants[variant] || 'primary'} ${className}`} {...props}>
      {children}
    </button>
  );
}
