const express = require("express");
const router = express.Router();

const {
  getAllLists,
  createList,
  updateList,
  deleteList,
  spinList,
  resetList,
} = require("../controllers/listsController");
const {
  validateCreateList,
  validateUpdateList,
} = require("../middlewares/validateList");

router.get("/", getAllLists);
router.post("/", validateCreateList, createList);
router.patch("/:id", validateUpdateList, updateList);
router.delete("/:id", deleteList);
router.post("/:id/spin", spinList);
router.post("/:id/reset", resetList);

module.exports = router;
