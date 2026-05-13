import mongoose, { Schema, Document } from 'mongoose';

export interface INotificationPreference extends Document {
  userId: mongoose.Types.ObjectId;
  pushEnabled: boolean;
  emailEnabled: boolean;
  types: {
    like: boolean;
    comment: boolean;
    follow: boolean;
    mention: boolean;
    share: boolean;
    friend_request: boolean;
    system: boolean;
  };
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  createdAt: Date;
  updatedAt: Date;
}

const notificationPreferenceSchema = new Schema<INotificationPreference>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'UserProfile',
      required: true,
      unique: true,
    },
    pushEnabled: { type: Boolean, default: true },
    emailEnabled: { type: Boolean, default: false },
    types: {
      like: { type: Boolean, default: true },
      comment: { type: Boolean, default: true },
      follow: { type: Boolean, default: true },
      mention: { type: Boolean, default: true },
      share: { type: Boolean, default: true },
      friend_request: { type: Boolean, default: true },
      system: { type: Boolean, default: true },
    },
    quietHoursEnabled: { type: Boolean, default: false },
    quietHoursStart: { type: String, default: '22:00' },
    quietHoursEnd: { type: String, default: '08:00' },
  },
  { timestamps: true }
);

export const NotificationPreference = mongoose.model<INotificationPreference>('NotificationPreference', notificationPreferenceSchema);
