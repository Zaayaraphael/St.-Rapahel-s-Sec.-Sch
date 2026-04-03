# Quick Reference: Loading & Toast Notifications

## Import Statements

```jsx
// Loading Spinners
import LoadingSpinner from '../components/LoadingSpinner';
import FullPageLoader from '../components/FullPageLoader';

// Toast Notifications
import { showSuccess, showError, showInfo, showWarning } from '../utils/toast';
```

## Loading Spinner Usage

### Inline Spinner
```jsx
{loading && <LoadingSpinner size="md" message="Loading..." />}
```

### Full Page Loader
```jsx
{loading && <FullPageLoader message="Please wait..." />}
```

### Button with Spinner
```jsx
<button disabled={loading} className="flex items-center justify-center">
  {loading ? (
    <>
      <LoadingSpinner size="sm" message="" />
      <span className="ml-2">Processing...</span>
    </>
  ) : (
    'Submit'
  )}
</button>
```

## Toast Notifications

### Success
```jsx
showSuccess('Operation completed!');
```

### Error
```jsx
showError('Something went wrong!');
```

### Info
```jsx
showInfo('Please note this information');
```

### Warning
```jsx
showWarning('This action cannot be undone');
```

## Complete Example

```jsx
import { useState } from 'react';
import axios from 'axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { showSuccess, showError } from '../utils/toast';

const MyComponent = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/data');
      setData(response.data);
      showSuccess('Data loaded successfully!');
    } catch (error) {
      showError(error.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {loading ? (
        <LoadingSpinner size="md" message="Loading data..." />
      ) : (
        <div>{/* Your content */}</div>
      )}
    </div>
  );
};
```

## Spinner Sizes

- `sm`: 24px (buttons, inline)
- `md`: 40px (cards, sections)
- `lg`: 64px (full page)

## Toast Duration

- Success: 3 seconds
- Error: 4 seconds
- Info: 3 seconds
- Warning: 3 seconds

## Common Patterns

### Form Submission
```jsx
const handleSubmit = async (formData) => {
  setLoading(true);
  try {
    await axios.post('/api/submit', formData);
    showSuccess('Form submitted successfully!');
    reset(); // Reset form
  } catch (error) {
    showError('Failed to submit form');
  } finally {
    setLoading(false);
  }
};
```

### Delete Operation
```jsx
const handleDelete = async (id) => {
  if (!confirm('Are you sure?')) return;
  
  setLoading(true);
  try {
    await axios.delete(`/api/items/${id}`);
    showSuccess('Item deleted successfully!');
    refreshList(); // Refresh the list
  } catch (error) {
    showError('Failed to delete item');
  } finally {
    setLoading(false);
  }
};
```

### Update Operation
```jsx
const handleUpdate = async (id, data) => {
  setLoading(true);
  try {
    await axios.put(`/api/items/${id}`, data);
    showSuccess('Item updated successfully!');
  } catch (error) {
    showError('Failed to update item');
  } finally {
    setLoading(false);
  }
};
```
