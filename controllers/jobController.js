import { getAllJobs , getJobCount , addJob } from "../models/jobs.js";

async function getJobs(req,res) {
    try{
        const page = Number(req.query.page || 1);

        if (!Number.isInteger(page) || page < 1) {
            return res.status(400).json({
                error: 'Invalid page number.'
            });
        }

        const jobs =  await getAllJobs(page);
        const totalJobs = await getJobCount();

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
        if (!['Pending', 'In Progress', 'Completed'].includes(status)) {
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

export { getJobs , createJob };