const { addToShoppingCart, getMyShoppingCart, removeMyShoppingCart } = require("./controller_import");

const router = require("express").Router();

router.post("/add_to_cart", addToShoppingCart);
router.get("/get_my_cart", getMyShoppingCart);
router.delete("/remove_my_cart/:id", removeMyShoppingCart);

module.exports = router;
