function OrderPage() {
  useEffect(() => {
  fetch("http://localhost:5000/api/orders")
    .then(res => res.json())
    .then(data => setOrders(data))
}, [])
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">Your Order</h1>
    </div>
  )
}

export default OrderPage
