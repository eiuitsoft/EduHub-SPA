export interface Project {
  id: string;
  name_VI: string | null;
  name_EN: string | null;
  description_VI: string | null;
  description_EN: string | null;
  imageUrl: string | null;
  link: string | null;
  sortOrder: number | null;
  projectCategoryId: string | null;
}
