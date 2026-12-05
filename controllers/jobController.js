import { getAllJobs , getJobCount , addJob ,updateJob ,deleteJob, getJobStats} from "../models/jobs.js";

async function getJobs(req,res) {
    try{
        const page = Number(req.query.page || 1);
        const search = req.query.search || '';
        const status = req.query.status || 'all';
        const priority = req.query.priority || 'all';
        const due = req.query.due || 'all';

        if (!Number.isInteger(page) || page < 1) {
            return res.status(400).json({
                error: 'Invalid page number.'
            });
        }

        const jobs =  await getAllJobs(page,search,status,priority,due);
        const totalJobs = await getJobCount(search,status,priority,due);

        res.status(200).json({
            jobs: jobs,
            currentPage: page,
            totalJobs: totalJobs,
            totalPages: Math.ceil(totalJobs / 15)
        });
    }    
    catch(error){
        console.error('Error retrieving jobs:',error.message);

        res.status(500).json({
            error: 'Failed to retrieve production jobs.'
        });

    }
}

async function createJob(req, res) {
    try {
        const {
            job_number,
            part_number,
            quantity,
            revision_level,
            start_date,
            due_date,
            status,
            hot_job
        } = req.body;

        // Check required fields
        if (!job_number || !part_number || !quantity ||
            !start_date || !due_date || !status) {

            return res.status(400).json({
                error: 'Please complete all required fields.'
            });
        }

        // Validate job number
        if (!/^378\d{3}$/.test(String(job_number))) {
            return res.status(400).json({
                error: 'Job number must be six digits starting with 378.'
            });
        }

        // Validate quantity
        if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
            return res.status(400).json({
                error: 'Quantity must be a positive whole number.'
            });
        }

        // Validate dates
        if (Number.isNaN(Date.parse(start_date)) ||
            Number.isNaN(Date.parse(due_date)) ||
            new Date(due_date) < new Date(start_date)) {

            return res.status(400).json({
                error: 'Please enter valid start and due dates.'
            });
        }

        // Validate status
        if (!['not-started', 'setup', 'in-production', 'completed'].includes(status)) {
            return res.status(400).json({
             error: 'Invalid job status.'
            });
        }

        if (typeof hot_job !== 'boolean') {
            return res.status(400).json({
                error: 'HOT job must be true or false.'
            });
        }

        const newJob = await addJob({
            job_number: String(job_number),
            part_number,
            quantity: Number(quantity),
            revision_level: revision_level || '',
            start_date,
            due_date,
            status,
            hot_job
        });

        res.status(201).json(newJob);

    } catch (error) {
        console.error('Error creating job:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                error: 'That job number already exists.'
            });
        }

        res.status(500).json({
            error: 'Failed to create production job.'
        });
    }
}

async function editJob(req, res) {
    try {
        const id = Number(req.params.id);

        const {
            quantity,
            due_date,
            status,
            hot_job
        } = req.body || {};

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Invalid job ID.'
            });
        }

        if (!Number.isInteger(Number(quantity)) ||
            Number(quantity) <= 0 ||
            quantity === null ||
            quantity === '') {
            return res.status(400).json({
                error: 'Quantity must be a positive whole number.'
            });
        }

        if (typeof due_date !== 'string' ||
            due_date.trim() === '' ||
            Number.isNaN(Date.parse(due_date))) {
            return res.status(400).json({
                error: 'Invalid due date.'
            });
        }

        if (!['not-started', 'setup', 'in-production', 'completed'].includes(status)) {
            return res.status(400).json({
                error: 'Invalid job status.'
            });
        }

        if (typeof hot_job !== 'boolean') {
            return res.status(400).json({
                error: 'HOT job must be true or false.'
            });
        }

        const updatedJob = await updateJob(id, {
            quantity: Number(quantity),
            due_date,
            status,
            hot_job
        });

        if (!updatedJob) {
            return res.status(404).json({
                error: 'Production job not found.'
            });
        }

        res.status(200).json(updatedJob);

    } catch (error) {
        console.error('Error updating job:', error.message);

        res.status(500).json({
            error: 'Failed to update production job.'
        });
    }
}


async function removeJob(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'Invalid job ID.'
            });
        }

        const deletedJob = await deleteJob(id);

        if (!deletedJob) {
            return res.status(404).json({
                error: 'Production job not found.'
            });
        }

        res.status(200).json({
            message: 'Production job deleted successfully!',
            job: deletedJob
        });

    } catch (error) {
        console.error('Error deleting job:', error.message);

        res.status(500).json({
            error: 'Failed to delete production job.'
        });
    }
}
async function getDashboardStats(req, res) {

    try {
        const stats = await getJobStats();

        res.json(stats);
    }
    catch (error) {
        console.error('Error loading dashboard stats:', error.message);

        res.status(500).json({
            error: 'Unable to load dashboard statistics.'
        });
    }
}

export { getJobs , createJob , editJob , removeJob , getDashboardStats};