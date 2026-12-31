"use client";

import FollowListModal from "./FollowListModal";

interface FollowingModalProps {
  isOpen: boolean;
  onClose: () => void;
  profileUserId?: string;
}

export default function FollowingModal(props: FollowingModalProps) {
  return <FollowListModal kind="following" {...props} />;
}
