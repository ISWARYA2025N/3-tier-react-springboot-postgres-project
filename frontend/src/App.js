import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

// API configuration
const API_URL = process.env.REACT_APP_API_URL || '/api/items';

function App() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch all items
  const fetchItems = useCallback(async () => {
    try {
      const response = await fetch(API_URL);

      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}: ${responseText || response.statusText}`
        );
      }

      const data = responseText ? JSON.parse(responseText) : [];

      if (!Array.isArray(data)) {
        throw new Error('Invalid API response: Expected an array of items');
      }

      setItems(data);
      setError('');

    } catch (err) {
      console.error('Fetch items error:', err);
      setError('Error loading items: ' + err.message);
    }
  }, []);

  // Load items when application starts
  useEffect(() => {
    const loadItems = async () => {
      setLoading(true);
      await fetchItems();
      setLoading(false);
    };

    loadItems();
  }, [fetchItems]);

  // Create a new item
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
        }),
      });

      const responseText = await response.text();

      console.log('Create item status:', response.status);
      console.log('Create item response:', responseText);

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}: ${responseText || response.statusText}`
        );
      }

      setName('');
      setDescription('');
      setSuccess('Item created successfully!');

      await fetchItems();

    } catch (err) {
      console.error('Create item error:', err);
      setError('Error creating item: ' + err.message);

    } finally {
      setLoading(false);
    }
  };

  // Delete an item
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      const responseText = await response.text();

      console.log('Delete item status:', response.status);
      console.log('Delete item response:', responseText);

      if (!response.ok) {
        throw new Error(
          `HTTP ${response.status}: ${responseText || response.statusText}`
        );
      }

      setSuccess('Item deleted successfully!');

      await fetchItems();

    } catch (err) {
      console.error('Delete item error:', err);
      setError('Error deleting item: ' + err.message);

    } finally {
      setLoading(false);
    }
  };

  // Application UI
  return (
    <div className="App">

      <header className="App-header">
        <h1>🚀 3-Tier Kubernetes Application</h1>
        <p>React + Spring Boot + PostgreSQL</p>
      </header>

      <main className="container">

        {/* Error message */}
        {error && (
          <div className="error">
            {error}
          </div>
        )}

        {/* Success message */}
        {success && (
          <div className="success">
            {success}
          </div>
        )}

        {/* Add item form */}
        <section className="form-section">

          <h2>Add New Item</h2>

          <form onSubmit={handleSubmit}>

            <div className="form-group">
              <input
                type="text"
                placeholder="Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <textarea
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={loading}
                rows="3"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !name.trim()}
            >
              {loading ? 'Processing...' : 'Add Item'}
            </button>

          </form>

        </section>

        {/* Items list */}
        <section className="items-section">

          <h2>Items ({items.length})</h2>

          {loading && items.length === 0 ? (
            <p>Loading items...</p>
          ) : items.length === 0 ? (
            <p className="empty">
              No items yet. Add one above!
            </p>
          ) : (

            <div className="items-grid">

              {items.map((item) => (

                <div key={item.id} className="item-card">

                  <h3>{item.name}</h3>

                  <p>
                    {item.description || 'No description'}
                  </p>

                  <div className="item-footer">

                    <small>ID: {item.id}</small>

                    <button
                      onClick={() => handleDelete(item.id)}
                      disabled={loading}
                      className="delete-btn"
                    >
                      Delete
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default App;
