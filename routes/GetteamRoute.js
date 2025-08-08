const {GetTeam,GetTeamById,AssignTeam,getAssignedTasks,updateAssignedTask}= require("../controller/GetTeam")
const router = require("express").Router();

router.get('/get-team',GetTeam);

router.get('/get-team/:id',GetTeamById);

router.post('/Assign',AssignTeam);
router.get('/Get-task/:id',getAssignedTasks);
router.put('/Update-task/:id',updateAssignedTask);


module.exports = router;

