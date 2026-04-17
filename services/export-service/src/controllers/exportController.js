const PDFDocument = require('pdfkit');

exports.exportTrials = async (req, res) => {
    const { trials } = req.body;
    
    if (!trials?.length) return res.status(400).json({ error: 'No trials provided' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="hopefinder-trials.pdf"');
    
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    doc.pipe(res);
    doc.fontSize(20).fillColor('#0D7377').text('HopeFinder — Trial Export', { align: 'center' });
    
    trials.forEach((trial, i) => {
        doc.fontSize(13).text(`${i + 1}. ${trial.title}`);
        doc.fontSize(9).text(`NCT ID: ${trial.nctId} | Match: ${(trial.matchScore * 100).toFixed(1)}%`);
        doc.moveDown();
    });
    
    doc.end();
};