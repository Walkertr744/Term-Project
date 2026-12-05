import pool from "./database.js";

async function getAllJobs(page, search = '', status = 'all', priority = 'all', due = 'all') {

    const limit = 15;
    const offset = (page - 1) * limit;

    const result = await pool.query(
        `SELECT * FROM jobs
         WHERE (job_number ILIKE $1 OR part_number ILIKE $1)
         AND ($2 = 'all' OR status = $2)
         AND (
             $3 = 'all'
             OR ($3 = 'hot' AND hot_job = true)
             OR ($3 = 'critical' AND hot_job = false
                 AND due_date <= (NOW() AT TIME ZONE 'America/New_York')::date + 3)
             OR ($3 = 'high' AND hot_job = false
                 AND due_date > (NOW() AT TIME ZONE 'America/New_York')::date + 3
                 AND due_date <= (NOW() AT TIME ZONE 'America/New_York')::date + 7)
             OR ($3 = 'medium' AND hot_job = false
                 AND due_date > (NOW() AT TIME ZONE 'America/New_York')::date + 7
                 AND due_date <= (NOW() AT TIME ZONE 'America/New_York')::date + 14)
             OR ($3 = 'low' AND hot_job = false
                 AND due_date > (NOW() AT TIME ZONE 'America/New_York')::date + 14)
         )
        AND (
            $4 = 'all'
            OR ($4 = 'overdue'
                AND due_date < (NOW() AT TIME ZONE 'America/New_York')::date)
            OR ($4 = 'today'
                AND due_date = (NOW() AT TIME ZONE 'America/New_York')::date)
            OR ($4 = '7'
                AND due_date >= (NOW() AT TIME ZONE 'America/New_York')::date
                AND due_date <= (NOW() AT TIME ZONE 'America/New_York')::date + 7)
            OR ($4 = '30'
                AND due_date >= (NOW() AT TIME ZONE 'America/New_York')::date
                AND due_date <= (NOW() AT TIME ZONE 'America/New_York')::date + 30)
        )                
         ORDER BY hot_job DESC, due_date ASC, id ASC
         LIMIT $5 OFFSET $6`,
        [`%${search}%`, status, priority, due, limit, offset]
    );

    return result.rows;
}




async function getJobCount(search = '', status = 'all', priority = 'all', due = 'all') {

    const result = await pool.query(
        `SELECT COUNT(*) FROM jobs
         WHERE (job_number ILIKE $1 OR part_number ILIKE $1)
         AND ($2 = 'all' OR status = $2)
         AND (
             $3 = 'all'
             OR ($3 = 'hot' AND hot_job = true)
             OR ($3 = 'critical' AND hot_job = false
                 AND due_date <= (NOW() AT TIME ZONE 'America/New_York')::date + 3)
             OR ($3 = 'high' AND hot_job = false
                 AND due_date > (NOW() AT TIME ZONE 'America/New_York')::date + 3
                 AND due_date <= (NOW() AT TIME ZONE 'America/New_York')::date + 7)
             OR ($3 = 'medium' AND hot_job = false
                 AND due_date > (NOW() AT TIME ZONE 'America/New_York')::date + 7
                 AND due_date <= (NOW() AT TIME ZONE 'America/New_York')::date + 14)
             OR ($3 = 'low' AND hot_job = false
                 AND due_date > (NOW() AT TIME ZONE 'America/New_York')::date + 14)
         )
         AND (
             $4 = 'all'
             OR ($4 = 'overdue'
                 AND due_date < (NOW() AT TIME ZONE 'America/New_York')::date)
             OR ($4 = 'today'
                 AND due_date = (NOW() AT TIME ZONE 'America/New_York')::date)
             OR ($4 = '7'
                 AND due_date >= (NOW() AT TIME ZONE 'America/New_York')::date
                 AND due_date <= (NOW() AT TIME ZONE 'America/New_York')::date + 7)
             OR ($4 = '30'
                 AND due_date >= (NOW() AT TIME ZONE 'America/New_York')::date
                 AND due_date <= (NOW() AT TIME ZONE 'America/New_York')::date + 30)
         )`,
        [`%${search}%`, status, priority, due]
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

async function updateJob(id, job) {

    const result = await pool.query(
        `UPDATE jobs
         SET quantity = $1,
             due_date = $2,
             status = $3,
             hot_job = $4
         WHERE id = $5
         RETURNING *`,
        [
            job.quantity,
            job.due_date,
            job.status,
            job.hot_job,
            id
        ]
    );

    return result.rows[0];
}

async function deleteJob(id) {

    const result = await pool.query(
        `DELETE FROM jobs
         WHERE id = $1
         RETURNING *`,
        [id]
    );

    return result.rows[0];
}


async function getJobStats() {

    const result = await pool.query(
        `SELECT
            COUNT(*) AS total_jobs,
            COUNT(*) FILTER (
                WHERE due_date >= (NOW() AT TIME ZONE 'America/New_York')::date
                AND due_date <= (NOW() AT TIME ZONE 'America/New_York')::date + 7
                AND status != 'completed'
            ) AS due_this_week,
            COUNT(*) FILTER (
                WHERE hot_job = true
            ) AS hot_jobs,
            COUNT(*) FILTER (
                WHERE status = 'in-production'
            ) AS machines_running
         FROM jobs`
    );

    return {
        totalJobs: Number(result.rows[0].total_jobs),
        dueThisWeek: Number(result.rows[0].due_this_week),
        hotJobs: Number(result.rows[0].hot_jobs),
        machinesRunning: Number(result.rows[0].machines_running)
    };
}


export {getAllJobs,getJobCount,addJob,updateJob,deleteJob,getJobStats};