export default function Stars({ rating }) {
  const full = Math.floor(rating)
  const half = rating % 1 >= 0.5
  const empty = Math.max(0, 5 - full - (half ? 1 : 0))
  return (
    <span className="text-sm text-voyage-gold">
      {'★'.repeat(full)}
      {half ? '½' : ''}
      {'☆'.repeat(empty)}
      <span className="ml-1 text-xs text-voyage-textDim">{rating}</span>
    </span>
  )
}

