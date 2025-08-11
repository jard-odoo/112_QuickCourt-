import React from 'react';

export default function FormDebug({ formData, photos }) {
  return (
    <div style={{ 
      position: 'fixed', 
      top: '10px', 
      right: '10px', 
      background: '#f0f0f0', 
      padding: '10px', 
      border: '1px solid #ccc',
      borderRadius: '5px',
      fontSize: '12px',
      maxWidth: '300px',
      zIndex: 1000
    }}>
      <h4>Form Debug</h4>
      <div>
        <strong>Name:</strong> {formData.name || 'empty'}<br/>
        <strong>Description:</strong> {formData.description || 'empty'}<br/>
        <strong>Location:</strong> {formData.location || 'empty'}<br/>
        <strong>Price:</strong> {formData.price_per_hour || 'empty'}<br/>
        <strong>Sports:</strong> {formData.sports_supported?.length || 0} selected<br/>
        <strong>Amenities:</strong> {formData.amenities?.length || 0} selected<br/>
        <strong>Photos:</strong> {photos?.length || 0} selected<br/>
        <hr/>
        <strong>Sports Array:</strong> {JSON.stringify(formData.sports_supported)}<br/>
        <strong>Amenities Array:</strong> {JSON.stringify(formData.amenities)}
      </div>
    </div>
  );
}
