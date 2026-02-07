const mongoose = require('mongoose');
const MONGO_URI = 'mongodb://localhost:27017/project_mgmt_app';

const projectSchema = new mongoose.Schema({
    title: String,
    members: Array
});
const Project = mongoose.model('Project', projectSchema);

async function check() {
    await mongoose.connect(MONGO_URI);
    const projects = await Project.find({});
    console.log('Total Projects:', projects.length);
    projects.forEach(p => {
        console.log(`- Project: ${p.title}, ID: ${p._id}, Members: ${JSON.stringify(p.members)}`);
    });
    process.exit();
}
check().catch(err => {
    console.error(err);
    process.exit(1);
});
