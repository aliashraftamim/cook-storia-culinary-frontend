"use client";

import FollowListModal from "./FollowListModal";

interface FollowersModalProps {
  isOpen: boolean;
  onClose: () => void;
  profileUserId?: string;
}

export default function FollowersModal(props: FollowersModalProps) {
  return <FollowListModal kind="followers" {...props} />;
}
