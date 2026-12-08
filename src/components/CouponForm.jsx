const CouponForm = ({ value, onChange, onApply, onRemove, applied, code = '', error, compact = false }) => (
  <div className="mt-5">
    <label htmlFor={compact ? 'checkout-coupon' : 'cart-coupon'} className="text-sm font-bold text-gray-700">Promo code</label>
    <div className="mt-2 flex gap-2">
      <input
        id={compact ? 'checkout-coupon' : 'cart-coupon'}
        value={applied ? code : value}
        onChange={(event) => onChange(event.target.value)}
        disabled={applied}
        placeholder="SHOP40 or XMAS40"
        className="min-w-0 flex-1 rounded-xl border-2 border-orange-100 px-3 py-2 text-sm uppercase outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 disabled:bg-green-50"
      />
      {applied ? (
        <button type="button" onClick={onRemove} className="rounded-xl border border-orange-200 px-3 py-2 text-sm font-bold text-orange-700 hover:bg-orange-50">Remove</button>
      ) : (
        <button type="button" onClick={onApply} className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-bold text-white hover:bg-black">Apply</button>
      )}
    </div>
    {error && <p role="alert" className="mt-2 text-sm font-medium text-red-600">{error}</p>}
    {applied && <p className="mt-2 text-sm font-semibold text-green-700">{code} applied: 40% off your subtotal.</p>}
    {!applied && <p className="mt-2 text-xs text-gray-500">SHOP40: first order · XMAS40: 40% off</p>}
  </div>
)

export default CouponForm
