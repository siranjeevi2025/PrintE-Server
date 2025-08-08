const { Schema, model } = require("mongoose");

const Order = model(
  "order_details",
  Schema(
    {
      user_id: {
        type: Schema.Types.ObjectId,
        ref: "user",
        required: true,
      },
      cart_items: {
        type: Object,
        required: true,
      },

      delivery_address: {
        type: Object,
        required: true,
      },
      Design: {
        type: String,
      },
      designerId: {
        type: Schema.Types.ObjectId,
        ref: "admin users",
      },
      
      designTime: {
        type: Number,
        required: false,
      },
      designStartTime: {
        type: Date,
        required: false,
      },
      designEndTime: {
        type: Date,
        required: false,
      },
      account_id:{
       type: Schema.Types.ObjectId,
      },
      payment_approved_by:{
        type: Schema.Types.ObjectId,
      },
      designed_by:{
        type: Schema.Types.ObjectId,
      },
      quality_checked_by:{
        type: Schema.Types.ObjectId,
      },
      delivered_by:{
        type: Schema.Types.ObjectId,
      },
      package_team_id:{
        type: Schema.Types.ObjectId,
      },
      Quality_check_id:{
        type: Schema.Types.ObjectId,
      },
      order_status: {
        type: String,
        required: true,
        default: "placed",
      },
      team_status: {
        type: String,
        required: true,
        default:"accounts"
      },
      pending_prize: {
        type: Number,
        required: false,
      },
      total_price: {
        type: Number,
        required: true,
      },
      payment_type: {
        type: String,
        required: true,
      },
      invoice_no: {
        type: String,
        required: true,
      },
      payment_id: {
        type: String,
      },
      gst_no: {
        type: String,
      },
    },
    {
      collection: "order_details",
      timestamps: true,
    }
  )
);

const order_delivery_timeline = model(
  "order_delivery_timeline",
  Schema(
    {
      order_id: {
        type: Schema.Types.ObjectId,
        ref: "order_details",
        required: true,
      },
      order_status: String,
      team_status: String,
      changed_by: {
        type: Schema.Types.ObjectId,
        ref: "admin_users"
      },
      changed_by_name: String,
      changed_by_role: String,
      notes: String,
      team_participation: {
        type: Map,
        of: new Schema({
          user_id: {
            type: Schema.Types.ObjectId,
            ref: "admin_users"
          },
          name: String,
          role: String,
          action: {
            type: String,
            enum: ['processed', 'verified', 'approved', 'rejected']
          },
          timestamp: {
            type: Date,
            default: Date.now
          }
        })
      }
    },
    {
      collection: "order_delivery_timeline",
      timestamps: true,
    }
  )
);

module.exports = {
  Order,
  order_delivery_timeline,
};
