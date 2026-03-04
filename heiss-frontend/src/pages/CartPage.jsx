import { useNavigate } from "react-router-dom"

function CartPage({ cart, setCart })
 {
  const navigate = useNavigate()
const handleConfirmOrder = async () => {

  const tableNumber = localStorage.getItem("tableNumber")

  try {
    const response = await fetch("http://localhost:5000/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        tableNumber,
        cart
      })
    })

    const data = await response.json()

    if (!response.ok) {
      alert(data.error)
      return
    }

    // ✅ SAVE ORDER ID
    localStorage.setItem("orderId", data._id)

    // ✅ CLEAR CART
    setCart([])
    localStorage.removeItem("cart")

    // ✅ REDIRECT TO TRACKING PAGE
    navigate(`/track/${data._id}`)

  } catch (error) {
    console.error(error)
    alert("Failed to connect to server")
  }
}

  const tableNumber = localStorage.getItem("tableNumber")

  const increaseQuantity = (id) => {
  setCart(prev =>
    prev.map(item =>
      item.id === id
        ? { ...item, quantity: item.quantity + 1 }
        : item
    )
  )
}

const decreaseQuantity = (id) => {
  setCart(prev =>
    prev
      .map(item =>
        item.id === id
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
      .filter(item => item.quantity > 0)
  )
}


  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  )

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  return (
    <div className="p-6">
      <p className="mb-4 text-green-600">
  Ordering from Table {tableNumber}
      </p>
      <h1 className="text-2xl font-bold mb-6">Your Order</h1>

      {cart.length === 0 ? (
        <p>Cart is empty</p>
      ) : (
        <>
         {cart.map(item => (
  <div key={item.id} className="flex justify-between items-center mb-3">
    <div>
      <p>{item.name}</p>
      <p className="text-sm text-gray-500">
        {item.price} BIF
      </p>
    </div>

    <div className="flex items-center gap-2">
      <button
        onClick={() => decreaseQuantity(item.id)}
        className="bg-gray-300 px-2 rounded"
      >
        -
      </button>

      <span>{item.quantity}</span>

      <button
        onClick={() => increaseQuantity(item.id)}
        className="bg-gray-300 px-2 rounded"
      >
        +
      </button>
    </div>
  </div>
))}

          <div className="border-t mt-4 pt-4 flex justify-between text-lg font-bold">
            <span>Total ({totalItems} items):   </span>
            <span>{totalPrice} BIF</span>
            <button
              disabled={cart.length === 0}
              onClick={handleConfirmOrder}
              className="mt-6 w-full bg-green-600 text-white py-3 rounded-lg"
            >
  Confirm Order
</button>

          </div>
        </>
      )}
    </div>
  )
}

export default CartPage
