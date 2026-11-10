export function BrandLogo({ className = "w-8 h-8" }) {
  return (
    <img 
      src="/logo.png" 
      alt="DAYNIX Logo" 
      className={`${className} object-contain`}
    />
  )
}