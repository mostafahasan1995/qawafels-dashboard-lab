import CreateEmployee from "@/components/employees/CreateEmployee";
import EmployeesDataTable from "@/components/employees/EmployeesDataTable";
import { Label } from "@/components/ui/label";
import { t } from "i18next";
import { motion } from "framer-motion";
import { Users, Sparkles } from "lucide-react";

const EmployeesSettings = () => {
  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.emp")}`}</title>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl border border-gray-100 bg-gradient-to-br from-white to-success-50/30 p-5 dark:border-gray-800 dark:bg-white/3 lg:p-6 shadow-xl"
      >
        {/* Decorative shapes */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-success-200/20 to-apache/20 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-br from-success-200/15 to-success-300/15 rounded-full blur-3xl -z-10" />

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-between pt-5 px-6"
        >
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="p-3 rounded-xl bg-brand-500 shadow-lg shadow-brand-600/35"
            >
              <Users className="size-6 text-white" />
            </motion.div>
            <div>
              <Label className="text-2xl font-extrabold text-brand-500">
                {t("employees.title")}
              </Label>
              <p className="text-sm text-gray-500 flex items-center gap-1">
                <Sparkles className="size-3" />
                {t("employees.employees_desc")}
              </p>
            </div>
          </div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <CreateEmployee />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mt-6 bg-white rounded-2xl border border-gray-100 shadow-lg overflow-hidden"
        >
          <EmployeesDataTable />
        </motion.div>
      </motion.div>
    </>
  );
};
export default EmployeesSettings;
