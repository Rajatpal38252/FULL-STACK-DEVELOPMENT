import React, { useEffect, useState } from 'react'

const App = () => {
  const [products, setProducts] = useState([])
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('')

  const getProducts = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/products')
      const data = await response.json()
      setProducts(data)
    } catch (error) {
      console.log('Error fetching products:', error)
    }
  }

  useEffect(() => {``
    getProducts()
  }, [])

  const addProduct = async (e) => {
    e.preventDefault()

    const response = await fetch('http://localhost:5000/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, price, category }),
    })

    const newProduct = await response.json()
    setProducts([...products, newProduct])
    setName('')
    setPrice('')
    setCategory('')
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h2>Product List</h2>

      <form onSubmit={addProduct} style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Product name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ marginRight: '10px' }}
        />
        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          style={{ marginRight: '10px' }}
        />
        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ marginRight: '10px' }}
        />
        <button type="submit">Add</button>
      </form>

      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <strong>{product.name}</strong> - ₹{product.price} - {product.category}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App           
