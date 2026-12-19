import { useState } from "react";
import { Card, CardContent, CardHeader } from "../ui/card";
import { Input } from "../ui/input";
import ContactUsDataTable from "./ContactUsDataTable";
import SubjectsSheet from "./Subjects/SubjectsSheet";
import { t } from "i18next";
import { motion } from "framer-motion";
import { EnvelopeIcon } from "@/icons";

export default function ContactUsCard() {
  const [search, setSearch] = useState<string>();
  return (
    <>
      <title>{`${t("titles.ataya")}${t("titles.inq")}`}</title>

      <Card>
        <CardHeader className="flex sm:items-center sm:justify-between sm:flex-row flex-col space-y-2 justify-start items-start">
          <div className="flex items-center gap-3 ">
            <motion.div
              whileHover={{ scale: 1.1, rotate: 10 }}
              className="p-3 rounded-xl bg-linear-to-br from-brand-500 to-brand-700 shadow-lg"
            >
              <EnvelopeIcon className="size-6 text-white" />
            </motion.div>
            <div>
              <h1 className="text-2xl font-bold bg-linear-to-r from-brand-700 to-brand-500 bg-clip-text text-transparent">
                {t("inquiries.title")}
              </h1>
            </div>
          </div>
          <SubjectsSheet />
        </CardHeader>
        <CardContent>
          <Input
            className="md:w-1/3 text-base"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("actions.search")}
          />
          <ContactUsDataTable search={search} />
        </CardContent>
      </Card>
    </>
  );
}
