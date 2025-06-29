module.exports = {
  beforeCreate(event) {
    // Clean phone number
    if (event.params.data.phone) {
      event.params.data.phone = event.params.data.phone.replace(/[^\d]/g, '');
    }
  },

  afterCreate(event) {
    // Send notification email
    const { result } = event;
    
    // You can add email notification logic here
    console.log('New contact message created:', result.id);
  },

  beforeUpdate(event) {
    // Add updated timestamp
    event.params.data.updatedAt = new Date();
  }
}; 