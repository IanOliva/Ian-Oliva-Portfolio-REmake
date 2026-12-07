# Segunda tanda de commits

Aplicar DESPUES de la primera tanda (la que termina en "docs: add 3D roadmap...").
Desde la raiz del repo, con el working tree limpio:

    git am --3way patches2/*.patch

Luego: npm run lint && npm run build
