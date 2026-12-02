import pool from "./database.js";

async function getAllJobs(page) {
    
    const limit = 15;
    const offset = (page-1) * limit;
    
    const result =  await pool.query(
        `SELECT * FROM jobs ORDER BY hot_job DESC, 
        due_date ASC, id ASC 
        LIMIT $1 OFFSEt $2`,
        [limit,offset]
    );
    return result.rows; 
}

async function getJobCount(){
    const result = await pool.query(
        'SELECT COUNT(*) FROM jobs'
    );

    return Number(result.rows[0].count);

}

async function addJob(job) {

    const result = await pool.query(
        `INSERT INTO jobs
        (job_number, part_number, quantity, revision_level,
         start_date, due_date, status, hot_job)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *`,
        [
            job.job_number,
            job.part_number,
            job.quantity,
            job.revision_level,
            job.start_date,
            job.due_date,
            job.status,
            job.hot_job
        ]
    );

    return result.rows[0];
}
export {getAllJobs,getJobCount,addJob};