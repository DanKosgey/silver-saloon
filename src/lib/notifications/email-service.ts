// Simple email notification service for salon bookings
// In a production environment, this would integrate with an email service like SendGrid, Nodemailer, etc.

interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

// Mock email service for development
export const emailService = {
  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      // In a real implementation, this would connect to an email service
      console.log('📧 Sending email notification:', {
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html
      });
      
      // Simulate email sending delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // In a real app, this would return the result of the email service call
      return true;
    } catch (error) {
      console.error('Failed to send email notification:', error);
      return false;
    }
  },
  
  // Send booking confirmation email
  async sendBookingConfirmation(booking: any): Promise<boolean> {
    const subject = `Salon Booking Confirmation - ${booking.service_type}`;
    const text = `
Dear ${booking.customer_name},

Thank you for booking a session with us!

Booking Details:
- Service: ${booking.service_type}
- Date: ${new Date(booking.appointment_date).toLocaleDateString()}
- Time: ${booking.appointment_time}
- Stylist: ${booking.stylist || 'To be assigned'}

We look forward to seeing you soon!

Best regards,
Belles Saloon Team
    `;
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #ec4899;">Salon Booking Confirmation</h2>
        <p>Dear ${booking.customer_name},</p>
        
        <p>Thank you for booking a session with us!</p>
        
        <div style="background-color: #fdf2f8; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #db2777; margin-top: 0;">Booking Details</h3>
          <p><strong>Service:</strong> ${booking.service_type}</p>
          <p><strong>Date:</strong> ${new Date(booking.appointment_date).toLocaleDateString()}</p>
          <p><strong>Time:</strong> ${booking.appointment_time}</p>
          <p><strong>Stylist:</strong> ${booking.stylist || 'To be assigned'}</p>
        </div>
        
        <p>We look forward to seeing you soon!</p>
        
        <p>Best regards,<br/>
        <strong>Belles Saloon Team</strong></p>
      </div>
    `;
    
    return this.sendEmail({
      to: booking.customer_email,
      subject,
      text,
      html
    });
  },
  
  // Send booking status update email
  async sendBookingStatusUpdate(booking: any, oldStatus: string): Promise<boolean> {
    const subject = `Booking Status Update - ${booking.service_type}`;
    const text = `
Dear ${booking.customer_name},

Your booking status has been updated.

Booking Details:
- Service: ${booking.service_type}
- Date: ${new Date(booking.appointment_date).toLocaleDateString()}
- Time: ${booking.appointment_time}
- Previous Status: ${oldStatus.replace('_', ' ')}
- New Status: ${booking.status.replace('_', ' ')}

If you have any questions, please contact us.

Best regards,
Belles Saloon Team
    `;
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #ec4899;">Booking Status Update</h2>
        <p>Dear ${booking.customer_name},</p>
        
        <p>Your booking status has been updated.</p>
        
        <div style="background-color: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #0ea5e9; margin-top: 0;">Booking Details</h3>
          <p><strong>Service:</strong> ${booking.service_type}</p>
          <p><strong>Date:</strong> ${new Date(booking.appointment_date).toLocaleDateString()}</p>
          <p><strong>Time:</strong> ${booking.appointment_time}</p>
          <p><strong>Previous Status:</strong> ${oldStatus.replace('_', ' ')}</p>
          <p><strong>New Status:</strong> ${booking.status.replace('_', ' ')}</p>
        </div>
        
        <p>If you have any questions, please contact us.</p>
        
        <p>Best regards,<br/>
        <strong>Belles Saloon Team</strong></p>
      </div>
    `;
    
    return this.sendEmail({
      to: booking.customer_email,
      subject,
      text,
      html
    });
  },
  
  // Send booking reminder email
  async sendBookingReminder(booking: any): Promise<boolean> {
    const subject = `Reminder: Your Salon Appointment Tomorrow`;
    const text = `
Dear ${booking.customer_name},

This is a friendly reminder that you have a salon appointment tomorrow.

Appointment Details:
- Service: ${booking.service_type}
- Date: ${new Date(booking.appointment_date).toLocaleDateString()}
- Time: ${booking.appointment_time}
- Stylist: ${booking.stylist || 'To be assigned'}

Please arrive 10 minutes early to complete any necessary paperwork.

We look forward to seeing you!

Best regards,
Belles Saloon Team
    `;
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #ec4899;">Appointment Reminder</h2>
        <p>Dear ${booking.customer_name},</p>
        
        <p>This is a friendly reminder that you have a salon appointment tomorrow.</p>
        
        <div style="background-color: #fffbeb; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
          <h3 style="color: #d97706; margin-top: 0;">Appointment Details</h3>
          <p><strong>Service:</strong> ${booking.service_type}</p>
          <p><strong>Date:</strong> ${new Date(booking.appointment_date).toLocaleDateString()}</p>
          <p><strong>Time:</strong> ${booking.appointment_time}</p>
          <p><strong>Stylist:</strong> ${booking.stylist || 'To be assigned'}</p>
        </div>
        
        <p style="background-color: #eff6ff; padding: 15px; border-radius: 6px;">
          <strong>⏰ Please arrive 10 minutes early</strong> to complete any necessary paperwork.
        </p>
        
        <p>We look forward to seeing you!</p>
        
        <p>Best regards,<br/>
        <strong>Belles Saloon Team</strong></p>
      </div>
    `;
    
    return this.sendEmail({
      to: booking.customer_email,
      subject,
      text,
      html
    });
  }
};