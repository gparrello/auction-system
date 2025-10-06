import nodemailer from 'nodemailer';

let transporter: nodemailer.Transporter | null = null;

export const initializeEmailService = async () => {
  try {
    transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    // Verify connection
    await transporter.verify();
    console.log('✅ Email service initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize email service:', error);
    throw error;
  }
};

export const sendEmail = async (to: string, subject: string, html: string) => {
  if (!transporter) {
    console.error('Email service not initialized');
    return false;
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      html
    });

    console.log('Email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
};

export const sendWelcomeEmail = async (email: string, username: string) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Welcome to Auction Game!</h2>
      <p>Hi ${username},</p>
      <p>Welcome to our auction platform! You can now start bidding on items or create your own auctions.</p>
      <p>Happy bidding!</p>
      <br>
      <p>Best regards,<br>The Auction Game Team</p>
    </div>
  `;

  return await sendEmail(email, 'Welcome to Auction Game!', html);
};

export const sendBidNotificationEmail = async (
  email: string,
  username: string,
  auctionTitle: string,
  bidAmount: number
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">New Bid on Your Auction</h2>
      <p>Hi ${username},</p>
      <p>Your auction "${auctionTitle}" has received a new bid of $${bidAmount.toFixed(2)}.</p>
      <p>Check it out and see how the bidding is going!</p>
      <br>
      <p>Best regards,<br>The Auction Game Team</p>
    </div>
  `;

  return await sendEmail(email, `New Bid: ${auctionTitle}`, html);
};

export const sendOutbidEmail = async (
  email: string,
  username: string,
  auctionTitle: string,
  bidAmount: number
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">You've Been Outbid!</h2>
      <p>Hi ${username},</p>
      <p>Your bid on "${auctionTitle}" has been outbid. The current highest bid is $${bidAmount.toFixed(2)}.</p>
      <p>Place a higher bid to stay in the game!</p>
      <br>
      <p>Best regards,<br>The Auction Game Team</p>
    </div>
  `;

  return await sendEmail(email, `Outbid: ${auctionTitle}`, html);
};

export const sendAuctionEndedEmail = async (
  email: string,
  username: string,
  auctionTitle: string,
  won: boolean,
  finalPrice?: number
) => {
  const html = won
    ? `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #28a745;">Congratulations! You Won!</h2>
        <p>Hi ${username},</p>
        <p>Congratulations! You won the auction "${auctionTitle}" with a final price of $${finalPrice?.toFixed(2)}.</p>
        <p>Contact the seller to arrange payment and delivery.</p>
        <br>
        <p>Best regards,<br>The Auction Game Team</p>
      </div>
    `
    : `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc3545;">Auction Ended</h2>
        <p>Hi ${username},</p>
        <p>The auction "${auctionTitle}" has ended. Unfortunately, you didn't win this time.</p>
        <p>Keep an eye out for other great auctions!</p>
        <br>
        <p>Best regards,<br>The Auction Game Team</p>
      </div>
    `;

  const subject = won ? `You Won: ${auctionTitle}` : `Auction Ended: ${auctionTitle}`;
  return await sendEmail(email, subject, html);
};