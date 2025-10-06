export interface BaseModel {
  createdDate: string;
  createdBy?: number;
  lastUpdatedAt?: string;
  lastUpdatedBy?: number;
  isDeleted?: boolean;
}
