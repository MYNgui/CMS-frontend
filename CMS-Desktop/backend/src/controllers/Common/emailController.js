const nodemailer = require('nodemailer');

const emailController = {
  async sendEmail(req, res) {
    try {
      const { to, subject, message } = req.body;
      const attachment = req.file;

      if (!to || !subject || !message) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // Create test account and transporter using Ethereal
      const testAccount = await nodemailer.createTestAccount();
      const transporter = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });

      const mailOptions = {
        from: `"Test Sender" <${testAccount.user}>`,
        to,
        subject,
        text: message,
        attachments: attachment
          ? [{
              filename: attachment.originalname,
              content: attachment.buffer,
            }]
          : [],
      };

      const info = await transporter.sendMail(mailOptions);

      return res.status(200).json({
        success: true,
        message: 'Email sent via Ethereal',
        previewUrl: nodemailer.getTestMessageUrl(info),
      });
    } catch (err) {
      console.error('Email send error:', err);
      return res.status(500).json({ error: 'Failed to send email' });
    }
  },
};

module.exports = emailController;