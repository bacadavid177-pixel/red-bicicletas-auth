var nodemailer = require('nodemailer');
var fs = require('fs');
var path = require('path');

var FROM = process.env.MAIL_FROM || 'Red de Bicicletas <no-reply@redbicicletas.com>';
var OUTBOX = path.join(__dirname, '..', 'emails');

var transporter;
var mode;

if (process.env.SMTP_HOST) {
  // SMTP real (por ejemplo Ethereal: https://ethereal.email)
  mode = 'smtp';
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
} else {
  // Desarrollo: el email se genera completo (formato .eml) y se guarda en la carpeta emails/
  mode = 'file';
  transporter = nodemailer.createTransport({ streamTransport: true, buffer: true, newline: 'windows' });
}

function sendMail(options) {
  return transporter.sendMail(options).then(function (info) {
    if (mode === 'file') {
      if (process.env.NODE_ENV !== 'test') {
        if (!fs.existsSync(OUTBOX)) fs.mkdirSync(OUTBOX);
        var file = path.join(OUTBOX, Date.now() + '-' + options.to.replace(/[^a-z0-9.@_-]/gi, '_') + '.eml');
        fs.writeFileSync(file, info.message);
        console.log('\n[mailer] Email enviado a ' + options.to + ' - ' + options.subject);
        console.log('[mailer] Guardado en ' + file);
        console.log('[mailer] ' + options.text.split('\n').filter(function (l) { return l.indexOf('http') === 0; }).join('\n'));
      }
    } else {
      console.log('[mailer] Email enviado a ' + options.to + ': ' + info.messageId);
      var preview = nodemailer.getTestMessageUrl(info);
      if (preview) console.log('[mailer] Vista previa: ' + preview);
    }
    return info;
  });
}

module.exports = { sendMail: sendMail, FROM: FROM, mode: mode };
