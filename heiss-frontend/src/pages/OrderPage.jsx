import { useEffect, useState } from "react"

function OrderPage() {
  const [orders, setOrders] = useState([])

  useEffect(() => {
    fetch("http://localhost:5000/api/orders")
      .then(res => res.json())
      .then(data => setOrders(data))
  }, [])

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Your Orders</h1>

      {orders.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map(order => (
            <div
              key={order._id}
              className="border p-3 rounded shadow-sm flex justify-between items-center"
            >
              <div>
                <p><strong>Table:</strong> {order.tableNumber}</p>
                <p><strong>Status:</strong> {order.status}</p>
                <p><strong>Total:</strong> BIF {order.totalPrice}</p>
                <p><strong>Ordered at:</strong> {new Date(order.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default OrderPage