"use client";

import { IoAdd } from "react-icons/io5";

import {
  Modal,
  ModalBody,
  ModalContent,
  ModalTrigger,
} from "@/src/components/UI/AnimetedModal";

import CreateSociety from "./CreateSociety";

interface CreateSocietyModalProps {
  /** Extra trigger styling, e.g. a white pill when sitting on the gradient hero. */
  triggerClassName?: string;
  /** Called after a society is created so the list can refresh. */
  onCreated?: () => void;
}

const CreateSocietyModal = ({
  triggerClassName = "",
  onCreated,
}: CreateSocietyModalProps) => {
  return (
    <Modal>
      <ModalTrigger
        className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-primary/30 transition hover:opacity-90 active:scale-[0.98] ${triggerClassName}`}
      >
        <IoAdd size={17} />
        Create society
      </ModalTrigger>

      <ModalBody className="min-h-0 w-full max-w-[calc(100%-2rem)] overflow-hidden rounded-2xl bg-content1 shadow-xl dark:bg-content1 sm:max-w-lg md:max-w-lg">
        <ModalContent className="min-h-0 p-0 md:p-0">
          <CreateSociety onCreated={onCreated} />
        </ModalContent>
      </ModalBody>
    </Modal>
  );
};

export default CreateSocietyModal;
