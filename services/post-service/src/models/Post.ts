import mongoose, { Schema, Document } from 'mongoose';

export interface IMedia {
  url: string;
  type: 'image' | 'video' | 'gif';
  width?: number;
  height?: number;
}

export interface IComment {
  _id?: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  content: string;
  likes: mongoose.Types.ObjectId[];
  likesCount: number;
  replies: IComment[];
  isEdited: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPost extends Document {
  authorId: mongoose.Types.ObjectId;
  content: string;
  media: IMedia[];
  hashtags: string[];
  mentions: string[];
  likes: mongoose.Types.ObjectId[];
  likesCount: number;
  comments: IComment[];
  commentsCount: number;
  sharesCount: number;
  isEdited: boolean;
  isDeleted: boolean;
  visibility: 'public' | 'followers' | 'private';
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'UserProfile', required: true },
    content: { type: String, required: true, maxlength: 1000 },
    likes: [{ type: Schema.Types.ObjectId, ref: 'UserProfile' }],
    likesCount: { type: Number, default: 0, min: 0 },
    replies: [{ type: Schema.Types.Mixed }],
    isEdited: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const postSchema = new Schema<IPost>(
  {
    authorId: {
      type: Schema.Types.ObjectId,
      ref: 'UserProfile',
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
      maxlength: 5000,
    },
    media: [{
      url: { type: String },
      type: { type: String, enum: ['image', 'video', 'gif'] },
      width: Number,
      height: Number,
    }],
    hashtags: [{
      type: String,
      lowercase: true,
    }],
    mentions: [{ type: String }],
    likes: [{ type: Schema.Types.ObjectId, ref: 'UserProfile' }],
    likesCount: { type: Number, default: 0, min: 0 },
    comments: [commentSchema],
    commentsCount: { type: Number, default: 0, min: 0 },
    sharesCount: { type: Number, default: 0, min: 0 },
    isEdited: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    visibility: {
      type: String,
      enum: ['public', 'followers', 'private'],
      default: 'public',
    },
  },
  {
    timestamps: true,
  }
);

postSchema.index({ authorId: 1, createdAt: -1 });
postSchema.index({ hashtags: 1, createdAt: -1 });
postSchema.index({ content: 'text', hashtags: 'text' });
postSchema.index({ createdAt: -1 });
postSchema.index({ isDeleted: 1, visibility: 1 });

export const Post = mongoose.model<IPost>('Post', postSchema);
