import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Label } from "../../components/ui/label";
import { Link } from "react-router-dom";
const SettingPages = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">الصفحات</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-4">
          <Label>الأسئلة الشائعة:</Label>
          <Link
            to={"https://app.starstech.sa/faqs"}
            className="text-brand-500 underline"
          >
            فتح الصفحة
          </Link>
        </div>{" "}
        <div className="flex items-center space-x-4">
          <Label>سياسة الخصوصية:</Label>
          <Link
            to={"https://app.starstech.sa/privacy"}
            className="text-brand-500 underline"
          >
            فتح الصفحة
          </Link>
        </div>{" "}
        <div className="flex items-center space-x-4">
          <Label>شروط الاستخدام: </Label>
          <Link
            to={"https://app.starstech.sa/term-conditions"}
            className="text-brand-500 underline"
          >
            فتح الصفحة
          </Link>
        </div>{" "}
        <div className="flex items-center space-x-4">
          <Label>اتصل بنا:</Label>
          <Link
            to={"https://app.starstech.sa/contact"}
            className="text-brand-500 underline"
          >
            فتح الصفحة
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};
export default SettingPages;
