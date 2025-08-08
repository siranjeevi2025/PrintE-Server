const { default: mongoose } = require("mongoose");
const { successResponse, errorResponse } = require("../helper/response.helper");
const { OrderDetailsSchema, orderdeliverytimelineSchema, ProductSchema } = require("./models_import");
const { order_delivery_timeline } = require("../modals/orderdetails.modals");
const _ = require("lodash");
const moment = require("moment");
const { orderMail, orderStatusMail } = require("../mail/sendMail");

const CreateOrder = async (req, res) => {
  try {
    const { id } = req.userData;
    _.get(req, "body.cart_items", []).map(async (res) => {
      let quantity_value = Number(_.get(res, "product_quantity", ""));
      let product_code = _.get(res, "product_variants[0].product_code", "");
      let current_stock = Number(_.get(res, "product_variants[0].stock", ""));
      await ProductSchema.updateOne({ "variants_price.product_unique_code": product_code }, { $set: { "variants_price.$[elem].stock": current_stock - quantity_value } }, { arrayFilters: [{ "elem.product_code": product_code }], new: true });
      req.body.invoice_no = `PRINTE${Date.now()}`;
      req.body.cart_items = res;
      const data = {
        ...req.body,
        user_id: id,
      };
      const result = await OrderDetailsSchema.create(data);
      const ordertime = {
        order_id: result._id,
      };
      await orderdeliverytimelineSchema.create(ordertime);

      const email = await orderMail({ ...result._doc, invoice_no: req.body.invoice_no });
    });

    successResponse(res, "Your Order Placed Successfully");
  } catch (err) {
    console.log(err);
    errorResponse(res, "");
  }
};

const CollectAllOrder = async (req, res) => {
  try {
    let where = {};

    const { id, search, limit, date_filter, order_status } = JSON.parse(req.params.id);

    if (id && id !== "null") {
      where._id = new mongoose.Types.ObjectId(id);
    }
    if (search && search !== "null") {
      where.invoice_no = { $regex: search, $options: "i" };
    }

    if (order_status && order_status !== "null") {
      where.order_status = order_status;
    }
    console.log(date_filter);
    if (date_filter && date_filter !== "null") {
      const startOfDay = moment(date_filter[0]).startOf("day").toDate();
      const endOfDay = moment(date_filter[1]).endOf("day").toDate();

      where.createdAt = { $gte: startOfDay, $lte: endOfDay };
    }

    const result = await OrderDetailsSchema.aggregate([
      {
        $match: where,
      },
      {
        $lookup: {
          from: "order_delivery_timeline",
          localField: "_id",
          foreignField: "order_id",
          as: "order_delivery_timeline",
        },
      },
      {
        $lookup: {
          from: "user",
          localField: "user_id",
          foreignField: "_id",
          as: "user_details",
          pipeline: [
            {
              $project: {
                password: 0,
              },
            },
          ],
        },
      },
      {
        $sort: {
          createdAt: -1,
        },
      },
      ...(limit ? [{ $limit: 5 }] : []),
    ]);
    return successResponse(res, "all orders get successfully", result);
  } catch (err) {
    console.log(err);
  }
};

const CollectMyOrders = async (req, res) => {
  try {
    const { id } = req.userData;

    let where = {
      user_id: new mongoose.Types.ObjectId(id),
    };

    // if (order_id) {
    //   where._id = new mongoose.Types.ObjectId(order_id);
    // }

    const result = await OrderDetailsSchema.aggregate([
      {
        $match: where,
      },
      {
        $lookup: {
          from: "order_delivery_timeline",
          localField: "_id",
          foreignField: "order_id",
          as: "order_delivery_timeline",
        },
      },
      {
        $sort: {
          createdAt: -1,
        },
      },
    ]);
    successResponse(res, "get user order success", result);
  } catch (err) {
    console.log(err);
    errorResponse(res, "");
  }
};

const UpdateOrderTeamStatus = async (req, res) => {
  try {
    const { order_id, team_status } = req.body;
    const result = await Order.findByIdAndUpdate(order_id, {
      team_status: team_status,
    }, { new: true }); // Return the updated document

    await order_delivery_timeline.create({ order_id, team_status: team_status });

    try {
      await orderStatusMail({ ...result._doc }); // Await the email sending
    } catch (emailError) {
      console.error("Email sending failed:", emailError);

    }

    return successResponse(res, "Update successful");
  } catch (err) {
    console.error("Error updating order status:", err);
    return errorResponse(res, "Failed to update order status");
  }
};


const UpdateOrderStatus = async (req, res) => {
  try {
    const { order_id, order_status } = req.body;
    const result = await OrderDetailsSchema.findByIdAndUpdate(order_id, {
      order_status: order_status,
    });

    await orderdeliverytimelineSchema.create(req.body);

    try {
      const email = await orderStatusMail({ ...result._doc });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
    }

    return successResponse(res, "update sucess");
  } catch (err) {
    console.log(err);
    errorResponse(res, "");
  }
};

const getOrderStates = async (req, res) => {
  try {
    const result = await orderdeliverytimelineSchema.aggregate([
      {
        $group: {
          _id: "order_status",
        },
      },
      {
        $sort: {
          createdAt: -1,
        },
      },
    ]);
  } catch (err) {
    console.log(err);
  }
};

module.exports = {
  CreateOrder,
  CollectAllOrder,
  CollectMyOrders,
  UpdateOrderStatus,
  getOrderStates,
};
