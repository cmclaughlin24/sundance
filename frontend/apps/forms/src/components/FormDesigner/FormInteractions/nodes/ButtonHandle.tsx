import { styled } from "@mui/material/styles";
import { Handle, type HandleProps } from "@xyflow/react";

const Component = styled(Handle)(({ theme }) => ({
  "&&": {
    pointerEvents: "all",
    cursor: "pointer",
    width: 18,
    height: 18,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: theme.palette.secondary.dark,
    transition: theme.transitions.create("background-color"),
  },
  "&&:hover": {
    background: theme.palette.action.hover,
  },
}));

export const ButtonHandle: React.FC<HandleProps> = function (props) {
  return <Component {...props} />;
};
