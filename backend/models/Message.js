import mongoose from 'mongoose';
const schema=new mongoose.Schema({room:{type:String,required:true,index:true},sender:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},senderName:{type:String,required:true},text:{type:String,required:true,maxlength:1000}},{timestamps:true});export default mongoose.model('Message',schema);
