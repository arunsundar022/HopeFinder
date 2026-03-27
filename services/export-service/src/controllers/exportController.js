const { generateTrialSummaryPdf } = require('../generators/pdfGenerator');

async function exportPdf(req, res, next) {
  try {
    const { trials = [], profile = {}, user = {} } = req.body || {};

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="hopefinder-trial-summary.pdf"'
    );

    const doc = generateTrialSummaryPdf({ user, profile, trials });
    doc.pipe(res);
  } catch (err) {
    next(err);
  }
}

module.exports = { exportPdf };

